import mongoose from "mongoose";
import Product from "../../models/Product.model.js";
import InventoryMovement from "../../models/InventoryMovement.model.js";
import ApiError from "../../utils/ApiError.js";

const getTargetStock = (product, variantId) => {
  if (product.hasVariants) {
    if (!variantId) throw new ApiError(400, "variantId is required for a product with variants");
    const variant = product.variants.id(String(variantId));
    if (!variant) throw new ApiError(404, "Product variant not found");
    return { variant, stock: variant.stock };
  }
  if (variantId) throw new ApiError(400, "variantId cannot be used for a product without variants");
  return { variant: null, stock: product.stock };
};

export const getInventoryOverview = async () => {
  const [totalProducts, lowStockProducts, outOfStockProducts, recentMovements, variantCounts] = await Promise.all([
    Product.countDocuments({ deletedAt: null }),
    Product.countDocuments({ deletedAt: null, hasVariants: false, $expr: { $and: [{ $gt: ["$stock", 0] }, { $lte: ["$stock", "$lowStockThreshold"] }] } }),
    Product.countDocuments({ deletedAt: null, hasVariants: false, stock: 0 }),
    InventoryMovement.find().sort({ createdAt: -1 }).limit(10)
      .populate("product", "name sku")
      .populate("performedBy", "name email")
      .lean(),
    Product.aggregate([
      { $match: { deletedAt: null, hasVariants: true } },
      { $unwind: "$variants" },
      { $match: { "variants.isActive": true } },
      { $group: {
        _id: null,
        low: { $sum: { $cond: [{ $and: [{ $gt: ["$variants.stock", 0] }, { $lte: ["$variants.stock", "$lowStockThreshold"] }] }, 1, 0] } },
        out: { $sum: { $cond: [{ $eq: ["$variants.stock", 0] }, 1, 0] } },
      } },
    ]),
  ]);
  return {
    totalProducts,
    lowStockProducts: lowStockProducts + (variantCounts[0]?.low || 0),
    outOfStockProducts: outOfStockProducts + (variantCounts[0]?.out || 0),
    recentMovements,
  };
};

export const getProductInventory = async (productId) => {
  const product = await Product.findOne({ _id: productId, deletedAt: null })
    .select("name sku stock lowStockThreshold hasVariants variants isActive isPublished")
    .lean();
  if (!product) throw new ApiError(404, "Product not found");
  return {
    product: {
      id: String(product._id),
      name: product.name,
      sku: product.sku,
      hasVariants: product.hasVariants,
      stock: product.stock,
      lowStockThreshold: product.lowStockThreshold,
      isActive: product.isActive,
      isPublished: product.isPublished,
      variants: product.variants?.map((variant) => ({
        id: String(variant._id),
        name: variant.name,
        sku: variant.sku,
        stock: variant.stock,
        lowStock: variant.stock <= product.lowStockThreshold,
        isActive: variant.isActive,
      })) || [],
    },
  };
};

export const listInventoryMovements = async ({ page, limit, productId, movementType }) => {
  const filter = {};
  if (productId) filter.product = productId;
  if (movementType) filter.movementType = movementType;
  const [items, total] = await Promise.all([
    InventoryMovement.find(filter)
      .populate("product", "name sku")
      .populate("order", "orderNumber")
      .populate("performedBy", "name email")
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),
    InventoryMovement.countDocuments(filter),
  ]);
  return { items, pagination: { page, limit, total, pages: Math.ceil(total / limit) } };
};

export const adjustInventory = async (payload, adminId) => {
  const session = await mongoose.startSession();
  let result;
  try {
    await session.withTransaction(async () => {
      const product = await Product.findOne({ _id: payload.productId, deletedAt: null }).session(session);
      if (!product) throw new ApiError(404, "Product not found");

      const target = getTargetStock(product, payload.variantId);
      const previousStock = target.stock;
      let delta;
      let movementType;

      if (payload.action === "stock_in") {
        delta = payload.quantity;
        movementType = "stock_in";
      } else if (payload.action === "stock_out") {
        delta = -payload.quantity;
        movementType = "stock_out";
      } else {
        delta = payload.newStock - previousStock;
        movementType = "adjustment";
        if (delta === 0) throw new ApiError(400, "New stock is the same as current stock");
      }

      const filter = { _id: product._id, deletedAt: null };
      const update = { $inc: {} };
      if (target.variant) {
        filter.variants = {
          $elemMatch: {
            _id: target.variant._id,
            ...(payload.action === "set_stock"
              ? { stock: previousStock }
              : delta < 0
                ? { stock: { $gte: -delta } }
                : {}),
          },
        };
        update.$inc["variants.$.stock"] = delta;
        update.$inc.stock = delta;
      } else {
        filter.hasVariants = false;
        if (payload.action === "set_stock") {
          filter.stock = previousStock;
          update.$set = { stock: payload.newStock };
          delete update.$inc;
        } else {
          if (delta < 0) filter.stock = { $gte: -delta };
          update.$inc.stock = delta;
        }
      }

      const updated = await Product.findOneAndUpdate(filter, update, {
        returnDocument: "before",
        session,
        runValidators: true,
        projection: target.variant
          ? { stock: 1, variants: { $elemMatch: { _id: target.variant._id } } }
          : { stock: 1 },
      });
      if (!updated) throw new ApiError(409, "Stock changed concurrently or is insufficient. Refresh and try again");

      const actualPreviousStock = target.variant
        ? updated.variants?.[0]?.stock
        : updated.stock;
      const newStock = actualPreviousStock + delta;

      const [movement] = await InventoryMovement.create([{
        product: product._id,
        variantId: target.variant ? String(target.variant._id) : null,
        movementType,
        quantity: Math.abs(delta),
        previousStock: actualPreviousStock,
        newStock,
        reason: payload.reason,
        performedBy: adminId,
      }], { session });

      result = {
        productId: String(product._id),
        variantId: target.variant ? String(target.variant._id) : null,
        previousStock: actualPreviousStock,
        newStock,
        movement,
      };
    });
    return result;
  } finally {
    await session.endSession();
  }
};
