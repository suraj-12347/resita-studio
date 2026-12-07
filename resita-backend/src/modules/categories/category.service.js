import mongoose from "mongoose";
import Category from "../../models/Category.model.js";
import ApiError from "../../utils/ApiError.js";

const slugify = (value) =>
  value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);

const ensureParentIsValid = async (parentCategory, categoryId = null) => {
  if (!parentCategory) return;

  if (!mongoose.isValidObjectId(parentCategory)) {
    throw new ApiError(400, "Invalid parent category ID");
  }

  if (categoryId && String(parentCategory) === String(categoryId)) {
    throw new ApiError(400, "A category cannot be its own parent");
  }

  const parent = await Category.findOne({
    _id: parentCategory,
    isActive: true,
  }).select("_id parentCategory");

  if (!parent) {
    throw new ApiError(400, "Parent category not found or inactive");
  }

  // Prevent moving a category beneath one of its own descendants.
  if (categoryId) {
    let current = parent;
    const visited = new Set();

    while (current?.parentCategory) {
      const currentId = String(current._id);
      if (visited.has(currentId)) {
        throw new ApiError(409, "Existing category hierarchy contains a cycle");
      }
      visited.add(currentId);

      if (String(current.parentCategory) === String(categoryId)) {
        throw new ApiError(400, "A category cannot be moved under its descendant");
      }

      current = await Category.findById(current.parentCategory).select("_id parentCategory");
    }
  }
};

const serializeCategory = (category) => ({
  id: String(category._id),
  name: category.name,
  slug: category.slug,
  description: category.description,
  image: category.image,
  parentCategory: category.parentCategory
    ? String(category.parentCategory._id || category.parentCategory)
    : null,
  isActive: category.isActive,
  displayOrder: category.displayOrder,
  createdBy: category.createdBy ? String(category.createdBy) : null,
  createdAt: category.createdAt,
  updatedAt: category.updatedAt,
});

const buildListQuery = ({ parentCategory, includeInactive = false }) => {
  const filter = {};
  if (!includeInactive) filter.isActive = true;
  if (parentCategory !== undefined) {
    filter.parentCategory = parentCategory === null ? null : parentCategory;
  }
  return filter;
};

export const createCategory = async (data, adminUserId) => {
  const slug = data.slug || slugify(data.name);

  if (!slug || slug.length < 2) {
    throw new ApiError(400, "Could not generate a valid slug from category name");
  }

  if (data.parentCategory) {
    await ensureParentIsValid(data.parentCategory);
  }

  const category = await Category.create({
    ...data,
    slug,
    createdBy: adminUserId,
  });

  return serializeCategory(category);
};

export const getPublicCategories = async (query) => {
  const filter = buildListQuery(query);
  const sortDirection = query.order === "desc" ? -1 : 1;
  const sort = { [query.sort]: sortDirection, _id: 1 };
  const skip = (query.page - 1) * query.limit;

  const [categories, total] = await Promise.all([
    Category.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(query.limit)
      .select("-createdBy")
      .lean(),
    Category.countDocuments(filter),
  ]);

  return {
    items: categories.map((category) => ({
      id: String(category._id),
      name: category.name,
      slug: category.slug,
      description: category.description,
      image: category.image,
      parentCategory: category.parentCategory ? String(category.parentCategory) : null,
      isActive: category.isActive,
      displayOrder: category.displayOrder,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    })),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
};

export const getAllCategoriesForAdmin = async (query) => {
  const filter = buildListQuery({ ...query, includeInactive: true });
  const sortDirection = query.order === "desc" ? -1 : 1;
  const sort = { [query.sort]: sortDirection, _id: 1 };
  const skip = (query.page - 1) * query.limit;

  const [categories, total] = await Promise.all([
    Category.find(filter)
      .sort(sort)
      .skip(skip)
      .limit(query.limit)
      .populate("parentCategory", "name slug")
      .lean(),
    Category.countDocuments(filter),
  ]);

  return {
    items: categories.map((category) => ({
      id: String(category._id),
      name: category.name,
      slug: category.slug,
      description: category.description,
      image: category.image,
      parentCategory: category.parentCategory
        ? {
            id: String(category.parentCategory._id),
            name: category.parentCategory.name,
            slug: category.parentCategory.slug,
          }
        : null,
      isActive: category.isActive,
      displayOrder: category.displayOrder,
      createdBy: category.createdBy ? String(category.createdBy) : null,
      createdAt: category.createdAt,
      updatedAt: category.updatedAt,
    })),
    pagination: {
      page: query.page,
      limit: query.limit,
      total,
      totalPages: Math.ceil(total / query.limit),
    },
  };
};

export const getCategoryById = async (categoryId) => {
  const category = await Category.findOne({
    _id: categoryId,
    isActive: true,
  }).populate("parentCategory", "name slug");

  if (!category) throw new ApiError(404, "Category not found");

  return serializeCategory(category);
};

export const updateCategory = async (categoryId, updates) => {
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(404, "Category not found");

  if (Object.hasOwn(updates, "parentCategory") && updates.parentCategory) {
    await ensureParentIsValid(updates.parentCategory, categoryId);
  }

  if (Object.hasOwn(updates, "name") && !Object.hasOwn(updates, "slug")) {
    updates.slug = slugify(updates.name);
    if (!updates.slug || updates.slug.length < 2) {
      throw new ApiError(400, "Could not generate a valid slug from category name");
    }
  }

  Object.assign(category, updates);
  await category.save();

  return serializeCategory(category);
};

export const updateCategoryStatus = async (categoryId, isActive) => {
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(404, "Category not found");

  if (!isActive) {
    const activeChildren = await Category.countDocuments({
      parentCategory: categoryId,
      isActive: true,
    });

    if (activeChildren > 0) {
      throw new ApiError(409, "Deactivate active subcategories before deactivating this category");
    }
  } else if (category.parentCategory) {
    const parent = await Category.findOne({
      _id: category.parentCategory,
      isActive: true,
    }).select("_id");

    if (!parent) {
      throw new ApiError(409, "Activate the parent category before activating this category");
    }
  }

  category.isActive = isActive;
  await category.save();

  return serializeCategory(category);
};

export const deleteCategory = async (categoryId) => {
  const category = await Category.findById(categoryId);
  if (!category) throw new ApiError(404, "Category not found");

  const childrenCount = await Category.countDocuments({
    parentCategory: categoryId,
  });

  if (childrenCount > 0) {
    throw new ApiError(409, "Category has subcategories. Remove or reassign them before deletion");
  }

  // Soft delete: preserve historical product/order references.
  category.isActive = false;
  await category.save();

  return {
    deleted: true,
    softDeleted: true,
    categoryId: String(category._id),
  };
};
