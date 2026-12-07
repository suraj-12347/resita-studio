import asyncHandler from "../../utils/asyncHandler.js";
import * as wishlistService from "./wishlist.service.js";

export const getWishlist = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.getWishlist(req.auth.userId);

  res.status(200).json({
    success: true,
    message: "Wishlist fetched successfully",
    data: wishlist,
  });
});

export const addWishlistItem = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.addWishlistItem(
    req.auth.userId,
    req.validated.body.productId
  );

  res.status(200).json({
    success: true,
    message: "Product added to wishlist successfully",
    data: wishlist,
  });
});

export const removeWishlistItem = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.removeWishlistItem(
    req.auth.userId,
    req.validated.params.productId
  );

  res.status(200).json({
    success: true,
    message: "Product removed from wishlist successfully",
    data: wishlist,
  });
});

export const clearWishlist = asyncHandler(async (req, res) => {
  const wishlist = await wishlistService.clearWishlist(req.auth.userId);

  res.status(200).json({
    success: true,
    message: "Wishlist cleared successfully",
    data: wishlist,
  });
});
