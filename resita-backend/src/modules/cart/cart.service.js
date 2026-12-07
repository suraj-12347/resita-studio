import mongoose from "mongoose";
import Cart from "../../models/Cart.model.js";
import Product from "../../models/Product.model.js";
import ApiError from "../../utils/ApiError.js";

const getOrCreateCart = async (userId) => {
  return Cart.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, items: [] } },
    {
      returnDocument: "after",
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );
};

const findPurchasableProduct = async (productId) => {
  const product = await Product.findOne({
    _id: productId,
    isActive: true,
    isPublished: true,
    deletedAt: null,
  });

  if (!product) {
    throw new ApiError(404, "Product is unavailable");
  }

  return product;
};

const resolveVariant = (product, variantId) => {
  if (product.hasVariants) {
    if (!variantId) {
      throw new ApiError(400, "Please select a product variant");
    }

    const variant = product.variants.id(variantId);

    if (!variant || !variant.isActive) {
      throw new ApiError(400, "Selected product variant is unavailable");
    }

    return variant;
  }

  if (variantId) {
    throw new ApiError(400, "This product does not have variants");
  }

  return null;
};

const validateCustomizations = (product, submittedCustomizations = []) => {
  if (!Array.isArray(submittedCustomizations)) {
    throw new ApiError(400, "Customizations must be an array");
  }

  if (!product.isCustomizable && submittedCustomizations.length > 0) {
    throw new ApiError(400, "This product does not support customization");
  }

  const productOptions = product.customizationOptions ?? [];
  const submittedIds = new Set();

  for (const entry of submittedCustomizations) {
    const id = String(entry.optionId);

    if (submittedIds.has(id)) {
      throw new ApiError(400, "Duplicate customization option is not allowed");
    }

    submittedIds.add(id);
  }

  const normalized = [];

  for (const entry of submittedCustomizations) {
    const option = productOptions.id(entry.optionId);

    if (!option) {
      throw new ApiError(400, "Invalid customization option");
    }

    if (option.type === "image") {
      throw new ApiError(
        400,
        "Image customization is not supported in cart yet. Please choose text/select options only."
      );
    }

    if (!["text", "select"].includes(option.type)) {
      throw new ApiError(400, "Unsupported customization type");
    }

    const value = String(entry.value ?? "").trim();

    if (!value) {
      throw new ApiError(400, `Please provide a value for "${option.name}"`);
    }

    if (option.type === "text" && option.maxLength && value.length > option.maxLength) {
      throw new ApiError(
        400,
        `"${option.name}" must not exceed ${option.maxLength} characters`
      );
    }

    if (option.type === "select" && !option.options.includes(value)) {
      throw new ApiError(400, `Invalid selection for "${option.name}"`);
    }

    normalized.push({
      optionId: option._id,
      name: option.name,
      type: option.type,
      value,
    });
  }

  for (const option of productOptions) {
    if (!option.required) continue;

    if (option.type === "image") {
      throw new ApiError(
        400,
        `The required "${option.name}" image customization is not available yet`
      );
    }

    if (!submittedIds.has(String(option._id))) {
      throw new ApiError(400, `Please provide required customization: ${option.name}`);
    }
  }

  return normalized.sort((a, b) =>
    String(a.optionId).localeCompare(String(b.optionId))
  );
};

const getStockAndPrice = (product, variant) => ({
  stock: variant ? variant.stock : product.stock,
  price: variant ? variant.price : product.price,
});

const sameCustomizations = (left = [], right = []) => {
  if (left.length !== right.length) return false;

  const normalize = (items) =>
    [...items]
      .map((item) => ({
        optionId: String(item.optionId),
        value: String(item.value),
      }))
      .sort((a, b) => a.optionId.localeCompare(b.optionId));

  return JSON.stringify(normalize(left)) === JSON.stringify(normalize(right));
};

const populateCart = async (cart) => {
  await cart.populate({
    path: "items.product",
    select:
      "name slug sku images price compareAtPrice stock hasVariants variants customizationOptions isCustomizable isActive isPublished deletedAt",
  });

  const items = cart.items.map((item) => {
    const product = item.product;
    const variant = product && item.variantId
      ? product.variants.id(String(item.variantId))
      : null;

    const unitPrice = product ? (variant?.price ?? product.price) : null;
    const availableStock = product ? (variant?.stock ?? product.stock) : 0;
    const isAvailable = Boolean(
      product &&
      product.isActive &&
      product.isPublished &&
      (!product.deletedAt) &&
      (!product.hasVariants || (variant && variant.isActive))
    );

    return {
      itemId: String(item._id),
      product: product
        ? {
            _id: String(product._id),
            name: product.name,
            slug: product.slug,
            sku: product.sku,
            images: product.images,
            isAvailable,
          }
        : null,
      variant: variant
        ? {
            _id: String(variant._id),
            name: variant.name,
            attributes: variant.attributes,
          }
        : null,
      variantId: item.variantId ? String(item.variantId) : null,
      customizations: item.customizations,
      quantity: item.quantity,
      unitPrice,
      lineTotal: unitPrice === null ? null : unitPrice * item.quantity,
      availableStock,
      isAvailable,
      addedAt: item.addedAt,
    };
  });

  const subtotal = items.reduce(
    (sum, item) => sum + (item.lineTotal ?? 0),
    0
  );

  return {
    _id: String(cart._id),
    user: String(cart.user),
    items,
    itemCount: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    updatedAt: cart.updatedAt,
  };
};

export const getCart = async (userId) => {
  const cart = await getOrCreateCart(userId);
  return populateCart(cart);
};

export const addCartItem = async (userId, payload) => {
  const product = await findPurchasableProduct(payload.productId);
  const variant = resolveVariant(product, payload.variantId);
  const customizations = validateCustomizations(
    product,
    payload.customizations ?? []
  );

  const { stock } = getStockAndPrice(product, variant);
  const quantity = payload.quantity ?? 1;

  if (stock < quantity) {
    throw new ApiError(400, "Requested quantity is not available in stock");
  }

  const cart = await getOrCreateCart(userId);
  const existingItem = cart.items.find(
    (item) =>
      String(item.product) === String(product._id) &&
      String(item.variantId ?? "") === String(variant?._id ?? "") &&
      sameCustomizations(item.customizations, customizations)
  );

  if (existingItem) {
    const newQuantity = existingItem.quantity + quantity;

    if (newQuantity > 99) {
      throw new ApiError(400, "Maximum cart quantity for an item is 99");
    }

    if (newQuantity > stock) {
      throw new ApiError(400, "Requested quantity exceeds available stock");
    }

    existingItem.quantity = newQuantity;
  } else {
    cart.items.push({
      product: product._id,
      variantId: variant?._id ?? null,
      customizations,
      quantity,
    });
  }

  await cart.save();
  return populateCart(cart);
};

export const updateCartItem = async (userId, itemId, quantity) => {
  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    throw new ApiError(404, "Cart not found");
  }

  const item = cart.items.id(itemId);

  if (!item) {
    throw new ApiError(404, "Cart item not found");
  }

  const product = await findPurchasableProduct(item.product);
  const variant = resolveVariant(product, item.variantId);
  const { stock } = getStockAndPrice(product, variant);

  if (quantity > stock) {
    throw new ApiError(400, "Requested quantity exceeds available stock");
  }

  item.quantity = quantity;
  await cart.save();

  return populateCart(cart);
};

export const removeCartItem = async (userId, itemId) => {
  const cart = await Cart.findOne({ user: userId });

  if (!cart) {
    throw new ApiError(404, "Cart not found");
  }

  const item = cart.items.id(itemId);

  if (!item) {
    throw new ApiError(404, "Cart item not found");
  }

  item.deleteOne();
  await cart.save();

  return populateCart(cart);
};

export const clearCart = async (userId) => {
  const cart = await getOrCreateCart(userId);
  cart.items = [];
  await cart.save();

  return populateCart(cart);
};
