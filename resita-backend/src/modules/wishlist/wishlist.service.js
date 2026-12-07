import Wishlist from "../../models/Wishlist.model.js";
import Product from "../../models/Product.model.js";
import ApiError from "../../utils/ApiError.js";

const getOrCreateWishlist = async (userId) => {
  return Wishlist.findOneAndUpdate(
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
  }).select("name slug sku images price isActive isPublished deletedAt");

  if (!product) {
    throw new ApiError(404, "Product is unavailable");
  }

  return product;
};

const formatWishlist = async (wishlist) => {
  await wishlist.populate({
    path: "items.product",
    select: "name slug sku images price isActive isPublished deletedAt",
  });

  const items = wishlist.items.map((item) => {
    const product = item.product;
    const isAvailable = Boolean(
      product &&
      product.isActive &&
      product.isPublished &&
      !product.deletedAt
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
            price: product.price,
            isAvailable,
          }
        : null,
      isAvailable,
      addedAt: item.addedAt,
    };
  });

  return {
    _id: String(wishlist._id),
    user: String(wishlist.user),
    items,
    itemCount: items.length,
    updatedAt: wishlist.updatedAt,
  };
};

export const getWishlist = async (userId) => {
  const wishlist = await getOrCreateWishlist(userId);
  return formatWishlist(wishlist);
};

export const addWishlistItem = async (userId, productId) => {
  const product = await findPurchasableProduct(productId);
  const wishlist = await getOrCreateWishlist(userId);

  const alreadyExists = wishlist.items.some(
    (item) => String(item.product) === String(product._id)
  );

  if (!alreadyExists) {
    wishlist.items.push({ product: product._id });
    await wishlist.save();
  }

  return formatWishlist(wishlist);
};

export const removeWishlistItem = async (userId, productId) => {
  const wishlist = await Wishlist.findOne({ user: userId });

  if (!wishlist) {
    throw new ApiError(404, "Wishlist not found");
  }

  const item = wishlist.items.find(
    (entry) => String(entry.product) === String(productId)
  );

  if (!item) {
    throw new ApiError(404, "Product not found in wishlist");
  }

  item.deleteOne();
  await wishlist.save();

  return formatWishlist(wishlist);
};

export const clearWishlist = async (userId) => {
  const wishlist = await getOrCreateWishlist(userId);
  wishlist.items = [];
  await wishlist.save();

  return formatWishlist(wishlist);
};
