import asyncHandler from "../../utils/asyncHandler.js";
import * as cartService from "./cart.service.js";

export const getCart = asyncHandler(async (req, res) => {
  const cart = await cartService.getCart(req.auth.userId);

  res.status(200).json({
    success: true,
    message: "Cart fetched successfully",
    data: cart,
  });
});

export const addCartItem = asyncHandler(async (req, res) => {
  const cart = await cartService.addCartItem(
    req.auth.userId,
    req.validated.body
  );

  res.status(200).json({
    success: true,
    message: "Item added to cart successfully",
    data: cart,
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const cart = await cartService.updateCartItem(
    req.auth.userId,
    req.validated.params.itemId,
    req.validated.body.quantity
  );

  res.status(200).json({
    success: true,
    message: "Cart item quantity updated successfully",
    data: cart,
  });
});

export const removeCartItem = asyncHandler(async (req, res) => {
  const cart = await cartService.removeCartItem(
    req.auth.userId,
    req.validated.params.itemId
  );

  res.status(200).json({
    success: true,
    message: "Item removed from cart successfully",
    data: cart,
  });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await cartService.clearCart(req.auth.userId);

  res.status(200).json({
    success: true,
    message: "Cart cleared successfully",
    data: cart,
  });
});
