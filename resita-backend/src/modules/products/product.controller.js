
import {
  createProduct,
  getPublicProducts,
  getPublicProductBySlug,
  getPublicProductById,
  getAdminProducts,
  getAdminProductById,
  updateProduct,
  updateProductStatus,
  updateProductFeatured,
  updateProductPublished,
  softDeleteProduct,
} from "./product.service.js";

export const createProductController = async (req, res) => {
  const product = await createProduct(
    req.validated.body,
    req.auth?.userId
  );

  return res.status(201).json({
    success: true,
    message: "Product created successfully",
    data: product,
  });
};

export const getPublicProductsController = async (req, res) => {
  const result = await getPublicProducts(req.validated.query);

  return res.status(200).json({
    success: true,
    message: "Products fetched successfully",
    data: result.products,
    pagination: result.pagination,
  });
};

export const getPublicProductBySlugController = async (req, res) => {
  const product = await getPublicProductBySlug(
    req.validated.params.slug
  );

  return res.status(200).json({
    success: true,
    message: "Product fetched successfully",
    data: product,
  });
};

export const getPublicProductByIdController = async (req, res) => {
  const product = await getPublicProductById(
    req.validated.params.productId
  );

  return res.status(200).json({
    success: true,
    message: "Product fetched successfully",
    data: product,
  });
};

export const getAdminProductsController = async (req, res) => {
  const result = await getAdminProducts(req.validated.query);

  return res.status(200).json({
    success: true,
    message: "Admin products fetched successfully",
    data: result.products,
    pagination: result.pagination,
  });
};

export const getAdminProductByIdController = async (req, res) => {
  const product = await getAdminProductById(
    req.validated.params.productId
  );

  return res.status(200).json({
    success: true,
    message: "Product fetched successfully",
    data: product,
  });
};

export const updateProductController = async (req, res) => {
  const product = await updateProduct(
    req.validated.params.productId,
    req.validated.body,
    req.auth?.userId
  );

  return res.status(200).json({
    success: true,
    message: "Product updated successfully",
    data: product,
  });
};

export const updateProductStatusController = async (req, res) => {
  const product = await updateProductStatus(
    req.validated.params.productId,
    req.validated.body.isActive,
    req.auth?.userId
  );

  return res.status(200).json({
    success: true,
    message: "Product status updated successfully",
    data: product,
  });
};

export const updateProductFeaturedController = async (req, res) => {
  const product = await updateProductFeatured(
    req.validated.params.productId,
    req.validated.body.isFeatured,
    req.auth?.userId
  );

  return res.status(200).json({
    success: true,
    message: "Product featured status updated successfully",
    data: product,
  });
};

export const updateProductPublishedController = async (req, res) => {
  const product = await updateProductPublished(
    req.validated.params.productId,
    req.validated.body.isPublished,
    req.auth?.userId
  );

  return res.status(200).json({
    success: true,
    message: "Product publish status updated successfully",
    data: product,
  });
};

export const deleteProductController = async (req, res) => {
  await softDeleteProduct(
    req.validated.params.productId,
    req.auth?.userId
  );

  return res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
};
