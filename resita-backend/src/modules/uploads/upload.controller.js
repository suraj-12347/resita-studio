
import asyncHandler from "../../utils/asyncHandler.js";

const uploadReviewImagesController = asyncHandler(async (req, res) => {
  return res.status(201).json({
    success: true,
    message: "Images uploaded successfully",
    data: {
      images: (req.uploadedImages || []).map((url) => ({
        url,
      })),
    },
  });
});

export default uploadReviewImagesController;
