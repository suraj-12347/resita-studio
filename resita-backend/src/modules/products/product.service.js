
import mongoose from "mongoose";

import Product from "../../models/Product.model.js";
import Category from "../../models/Category.model.js";
import ApiError from "../../utils/ApiError.js";

const activeProductFilter = {
  deletedAt: null,
};

const publicProductFilter = {
  deletedAt: null,
  isActive: true,
  isPublished: true,
};

const checkCategory = async (categoryId, subcategoryId = null) => {
  const category = await Category.findOne({
    _id: categoryId,
    isActive: true,
  });

  if (!category) {
    throw new ApiError(404, "Category not found or inactive");
  }

  if (subcategoryId) {
    const subcategory = await Category.findOne({
      _id: subcategoryId,
      isActive: true,
      parentCategory: categoryId,
    });

    if (!subcategory) {
      throw new ApiError(
        400,
        "Subcategory does not belong to the selected category"
      );
    }
  }
};

const checkUniqueFields = async (
  { slug, sku },
  excludeProductId = null
) => {
  const filter = excludeProductId
    ? { _id: { $ne: excludeProductId }, deletedAt: null }
    : { deletedAt: null };

  if (slug) {
    const existingSlug = await Product.findOne({
      ...filter,
      slug,
    });

    if (existingSlug) {
      throw new ApiError(409, "Product slug already exists");
    }
  }

  if (sku) {
    const existingSku = await Product.findOne({
      ...filter,
      sku: sku.toUpperCase(),
    });

    if (existingSku) {
      throw new ApiError(409, "Product SKU already exists");
    }
  }
};

const prepareVariantValues = (data) => {
  if (!data.hasVariants) return data;

  const activeVariants = data.variants.filter(
    (variant) => variant.isActive !== false
  );

  if (activeVariants.length === 0) {
    throw new ApiError(400, "At least one active variant is required");
  }

  return {
    ...data,
    price: Math.min(...activeVariants.map((variant) => variant.price)),
    stock: activeVariants.reduce(
      (total, variant) => total + Number(variant.stock || 0),
      0
    ),
  };
};

const normalizeProductData = (data) => {
  const normalized = { ...data };

  if (normalized.sku) {
    normalized.sku = normalized.sku.trim().toUpperCase();
  }

  if (normalized.slug) {
    normalized.slug = normalized.slug.trim().toLowerCase();
  }

  if (normalized.tags) {
    normalized.tags = [
      ...new Set(normalized.tags.map((tag) => tag.trim().toLowerCase())),
    ];
  }

  if (normalized.materials) {
    normalized.materials = [
      ...new Set(
        normalized.materials.map((material) => material.trim())
      ),
    ];
  }

  if (normalized.images?.length) {
    normalized.images = normalized.images.map((image, index) => ({
      ...image,
      displayOrder: image.displayOrder ?? index,
    }));
  }

  return normalized;
};

export const createProduct = async (data, userId) => {
  const normalized = normalizeProductData(data);

  await checkCategory(
    normalized.category,
    normalized.subcategory || null
  );

  await checkUniqueFields({
    slug: normalized.slug,
    sku: normalized.sku,
  });

  const prepared = prepareVariantValues(normalized);

  const product = await Product.create({
    ...prepared,
    createdBy: userId || null,
    updatedBy: userId || null,
  });

  return Product.findById(product._id)
    .populate("category", "name slug")
    .populate("subcategory", "name slug");
};

export const getPublicProducts = async (query) => {
  const {
    page,
    limit,
    search,
    category,
    subcategory,
    isFeatured,
    sortBy,
    sortOrder,
  } = query;

  const filter = { ...publicProductFilter };

  if (category) filter.category = category;
  if (subcategory) filter.subcategory = subcategory;
  if (isFeatured !== undefined) filter.isFeatured = isFeatured;

  if (search) {
    filter.$text = { $search: search };
  }

  const skip = (page - 1) * limit;

  const sort = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select("-costPrice -createdBy -updatedBy")
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),

    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
};

export const getPublicProductBySlug = async (slug) => {
  const product = await Product.findOne({
    ...publicProductFilter,
    slug,
  })
    .select("-costPrice -createdBy -updatedBy")
    .populate("category", "name slug")
    .populate("subcategory", "name slug");

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  return product;
};

export const getAdminProducts = async (query) => {
  const {
    page,
    limit,
    search,
    category,
    subcategory,
    isFeatured,
    isActive,
    isPublished,
    sortBy,
    sortOrder,
  } = query;

  const filter = { ...activeProductFilter };

  if (category) filter.category = category;
  if (subcategory) filter.subcategory = subcategory;
  if (isFeatured !== undefined) filter.isFeatured = isFeatured;
  if (isActive !== undefined) filter.isActive = isActive;
  if (isPublished !== undefined) filter.isPublished = isPublished;

  if (search) {
    filter.$text = { $search: search };
  }

  const skip = (page - 1) * limit;

  const sort = {
    [sortBy]: sortOrder === "asc" ? 1 : -1,
  };

  const [products, total] = await Promise.all([
    Product.find(filter)
      .select("+costPrice")
      .populate("category", "name slug")
      .populate("subcategory", "name slug")
      .populate("createdBy", "name email")
      .populate("updatedBy", "name email")
      .sort(sort)
      .skip(skip)
      .limit(limit)
      .lean(),

    Product.countDocuments(filter),
  ]);

  return {
    products,
    pagination: {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      hasNextPage: page * limit < total,
      hasPreviousPage: page > 1,
    },
  };
};

export const getAdminProductById = async (productId) => {
  const product = await Product.findOne({
    _id: productId,
    deletedAt: null,
  })
    .select("+costPrice")
    .populate("category", "name slug")
    .populate("subcategory", "name slug")
    .populate("createdBy", "name email")
    .populate("updatedBy", "name email");

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  return product;
};

export const updateProduct = async (productId, data, userId) => {
  const existingProduct = await Product.findOne({
    _id: productId,
    deletedAt: null,
  });

  if (!existingProduct) {
    throw new ApiError(404, "Product not found");
  }

  const normalized = normalizeProductData(data);

  const categoryId = normalized.category || existingProduct.category;
  const subcategoryId =
    normalized.subcategory !== undefined
      ? normalized.subcategory
      : existingProduct.subcategory;

  if (normalized.category || normalized.subcategory !== undefined) {
    await checkCategory(categoryId, subcategoryId || null);
  }

  await checkUniqueFields(
    {
      slug: normalized.slug,
      sku: normalized.sku,
    },
    productId
  );

  const updatedData = {
    ...normalized,
    updatedBy: userId || null,
  };

  const hasVariants =
    normalized.hasVariants !== undefined
      ? normalized.hasVariants
      : existingProduct.hasVariants;

  if (hasVariants) {
    const variants =
      normalized.variants !== undefined
        ? normalized.variants
        : existingProduct.variants.map((variant) => ({
            name: variant.name,
            sku: variant.sku,
            attributes: Object.fromEntries(variant.attributes || []),
            price: variant.price,
            compareAtPrice: variant.compareAtPrice,
            stock: variant.stock,
            isActive: variant.isActive,
          }));

    const activeVariants = variants.filter(
      (variant) => variant.isActive !== false
    );

    if (activeVariants.length === 0) {
      throw new ApiError(400, "At least one active variant is required");
    }

    updatedData.price = Math.min(
      ...activeVariants.map((variant) => variant.price)
    );

    updatedData.stock = activeVariants.reduce(
      (total, variant) => total + Number(variant.stock || 0),
      0
    );
  }

  const product = await Product.findOneAndUpdate(
    { _id: productId, deletedAt: null },
    { $set: updatedData },
    {
      returnDocument: "after",
      runValidators: true,
    }
  )
    .select("+costPrice")
    .populate("category", "name slug")
    .populate("subcategory", "name slug");

  return product;
};

export const updateProductStatus = async (
  productId,
  isActive,
  userId
) => {
  const product = await Product.findOneAndUpdate(
    { _id: productId, deletedAt: null },
    {
      $set: {
        isActive,
        updatedBy: userId || null,
      },
    },
    { returnDocument: "after", runValidators: true }
  );

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  return product;
};

export const updateProductFeatured = async (
  productId,
  isFeatured,
  userId
) => {
  const product = await Product.findOneAndUpdate(
    { _id: productId, deletedAt: null },
    {
      $set: {
        isFeatured,
        updatedBy: userId || null,
      },
    },
    { returnDocument: "after", runValidators: true }
  );

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  return product;
};

export const updateProductPublished = async (
  productId,
  isPublished,
  userId
) => {
  const product = await Product.findOneAndUpdate(
    { _id: productId, deletedAt: null },
    {
      $set: {
        isPublished,
        updatedBy: userId || null,
      },
    },
    { returnDocument: "after", runValidators: true }
  );

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  return product;
};

export const softDeleteProduct = async (productId, userId) => {
  const product = await Product.findOneAndUpdate(
    {
      _id: productId,
      deletedAt: null,
    },
    {
      $set: {
        deletedAt: new Date(),
        isActive: false,
        isPublished: false,
        updatedBy: userId || null,
      },
    },
    { returnDocument: "after" }
  );

  if (!product) {
    throw new ApiError(404, "Product not found or already deleted");
  }

  return product;
};

export const getPublicProductById = async (productId) => {
  if (!mongoose.Types.ObjectId.isValid(productId)) {
    throw new ApiError(400, "Invalid product ID");
  }

  const product = await Product.findOne({
    _id: productId,
    ...publicProductFilter,
  })
    .select("-costPrice -createdBy -updatedBy")
    .populate("category", "name slug")
    .populate("subcategory", "name slug");

  if (!product) {
    throw new ApiError(404, "Product not found");
  }

  return product;
};