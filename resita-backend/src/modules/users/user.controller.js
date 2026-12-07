import asyncHandler from "../../utils/asyncHandler.js";

import {
  getUserProfile,
  updateUserProfile,
  updateMarketingPreferences,
  deleteUserAccount,
} from "./user.service.js";

export const getProfileController = asyncHandler(async (req, res) => {
  const user = await getUserProfile(req.auth.userId);

  return res.status(200).json({
    success: true,
    message: "User profile fetched successfully",
    data: { user },
  });
});

export const updateProfileController = asyncHandler(async (req, res) => {
  const user = await updateUserProfile(
    req.auth.userId,
    req.validated.body
  );

  return res.status(200).json({
    success: true,
    message: "User profile updated successfully",
    data: { user },
  });
});

export const updateMarketingPreferencesController = asyncHandler(
  async (req, res) => {
    const user = await updateMarketingPreferences(
      req.auth.userId,
      req.validated.body.marketingConsent
    );

    return res.status(200).json({
      success: true,
      message: "Marketing preferences updated successfully",
      data: { user },
    });
  }
);

export const deleteAccountController = asyncHandler(async (req, res) => {
  const result = await deleteUserAccount(req.auth.userId);

  return res.status(200).json({
    success: true,
    message: "Account deleted successfully",
    data: result,
  });
});
