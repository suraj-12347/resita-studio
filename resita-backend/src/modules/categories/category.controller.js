
import asyncHandler from "../../utils/asyncHandler.js";
import {
  createCategory,
  getPublicCategories,
  getAllCategoriesForAdmin,
  getCategoryById,
  updateCategory,
  updateCategoryStatus,
  deleteCategory,
} from "./category.service.js";

const getUploadedImageUrl = (file) => {
  if (!file) return undefined;

  return `/uploads/categories/${file.filename}`;
};

export const createCategoryController = asyncHandler(async (req, res) => {
  const payload = {
    ...req.validated.body,
  };

  const imageUrl = getUploadedImageUrl(req.file);

  if (imageUrl) {
    payload.image = imageUrl;
  }

  const category = await createCategory(payload, req.auth.userId);

  res.status(201).json({
    success: true,
    message: "Category created successfully",
    data: category,
  });
});

export const getPublicCategoriesController = asyncHandler(async (req, res) => {
  const result = await getPublicCategories(req.validated.query);

  res.status(200).json({
    success: true,
    message: "Categories fetched successfully",
    data: result,
  });
});

export const getAllCategoriesForAdminController = asyncHandler(async (req, res) => {
  const result = await getAllCategoriesForAdmin(req.validated.query);

  res.status(200).json({
    success: true,
    message: "Categories fetched successfully",
    data: result,
  });
});

export const getCategoryByIdController = asyncHandler(async (req, res) => {
  const category = await getCategoryById(req.validated.params.categoryId);

  res.status(200).json({
    success: true,
    message: "Category fetched successfully",
    data: category,
  });
});

export const updateCategoryController = asyncHandler(async (req, res) => {
  const payload = {
    ...req.validated.body,
  };

  const imageUrl = getUploadedImageUrl(req.file);

  if (imageUrl) {
    payload.image = imageUrl;
  }

  const category = await updateCategory(
    req.validated.params.categoryId,
    payload
  );

  res.status(200).json({
    success: true,
    message: "Category updated successfully",
    data: category,
  });
});

export const updateCategoryStatusController = asyncHandler(async (req, res) => {
  const category = await updateCategoryStatus(
    req.validated.params.categoryId,
    req.validated.body.isActive
  );

  res.status(200).json({
    success: true,
    message: "Category status updated successfully",
    data: category,
  });
});

export const deleteCategoryController = asyncHandler(async (req, res) => {
  const result = await deleteCategory(req.validated.params.categoryId);

  res.status(200).json({
    success: true,
    message: "Category deactivated successfully",
    data: result,
  });
});
