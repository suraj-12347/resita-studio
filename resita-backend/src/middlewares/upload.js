
import multer from "multer";
import path from "path";
import { mkdirSync } from "fs";
import { open, unlink } from "fs/promises";
import { randomUUID } from "crypto";

import ApiError from "../utils/ApiError.js";

const allowedMimeTypes = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp",
  "image/gif": ".gif",
};

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const createUploadDirectory = (folder) => {
  const directory = path.resolve(process.cwd(), "uploads", folder);
  mkdirSync(directory, { recursive: true });
  return directory;
};

const createStorage = (folder) => {
  const directory = createUploadDirectory(folder);

  return multer.diskStorage({
    destination: (req, file, cb) => {
      cb(null, directory);
    },

    filename: (req, file, cb) => {
      const extension = allowedMimeTypes[file.mimetype];

      if (!extension) {
        return cb(new ApiError(400, "Unsupported image type"));
      }

      cb(null, `${randomUUID()}${extension}`);
    },
  });
};

const fileFilter = (req, file, cb) => {
  if (!allowedMimeTypes[file.mimetype]) {
    return cb(
      new ApiError(
        400,
        "Only JPEG, PNG, WEBP and GIF images are allowed"
      )
    );
  }

  cb(null, true);
};

const createUploader = (folder, maxFiles = 5) =>
  multer({
    storage: createStorage(folder),
    fileFilter,
    limits: {
      fileSize: MAX_FILE_SIZE,
      files: maxFiles,
      fields: 30,
      fieldSize: 256 * 1024,
      parts: maxFiles + 30,
    },
  });

const upload = createUploader("categories", 1);

export const productUpload = createUploader("products", 5);
export const reviewUpload = createUploader("reviews", 5);

// Cleanup files whenever the request ends with an error response.
export const cleanupFailedUploads = (req, res, next) => {
  res.once("finish", () => {
    if (res.statusCode < 400) return;

    const files = [
      ...(Array.isArray(req.files) ? req.files : []),
      ...(req.file ? [req.file] : []),
    ];

    void Promise.all(
      files
        .filter((file) => file?.path)
        .map((file) =>
          unlink(file.path).catch((error) => {
            if (error.code !== "ENOENT") {
              console.error("Upload cleanup failed:", error.message);
            }
          })
        )
    );
  });

  next();
};

// Detect actual image format using file signatures.
const detectImageExtension = (buffer) => {
  // JPEG
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return ".jpg";
  }

  // PNG
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(
      Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
    )
  ) {
    return ".png";
  }

  // GIF
  const gifHeader = buffer.subarray(0, 6).toString("ascii");

  if (gifHeader === "GIF87a" || gifHeader === "GIF89a") {
    return ".gif";
  }

  // WEBP
  if (
    buffer.length >= 12 &&
    buffer.subarray(0, 4).toString("ascii") === "RIFF" &&
    buffer.subarray(8, 12).toString("ascii") === "WEBP"
  ) {
    return ".webp";
  }

  return null;
};

const validateOneImage = async (file) => {
  const handle = await open(file.path, "r");

  try {
    const buffer = Buffer.alloc(16);

    const { bytesRead } = await handle.read(
      buffer,
      0,
      buffer.length,
      0
    );

    const actualExtension = detectImageExtension(
      buffer.subarray(0, bytesRead)
    );

    const declaredExtension = allowedMimeTypes[file.mimetype];

    if (!actualExtension || actualExtension !== declaredExtension) {
      throw new ApiError(
        400,
        `Invalid image content: ${file.originalname}`
      );
    }
  } finally {
    await handle.close();
  }
};

export const validateUploadedImages = async (req, res, next) => {
  const files = [
    ...(Array.isArray(req.files) ? req.files : []),
    ...(req.file ? [req.file] : []),
  ];

  try {
    for (const file of files) {
      await validateOneImage(file);
    }

    next();
  } catch (error) {
    next(error);
  }
};

// Product image metadata validation.
const parseImageMetadata = (rawMetadata, fileCount) => {
  if (rawMetadata === undefined || rawMetadata === "") {
    return Array.from({ length: fileCount }, (_, index) => ({
      alt: "",
      isPrimary: index === 0,
      displayOrder: index,
    }));
  }

  let metadata;

  try {
    metadata = JSON.parse(rawMetadata);
  } catch {
    throw new ApiError(400, "imageMetadata must contain valid JSON");
  }

  if (!Array.isArray(metadata) || metadata.length !== fileCount) {
    throw new ApiError(
      400,
      "imageMetadata must match the uploaded image count"
    );
  }

  const normalized = metadata.map((item, index) => {
    if (!item || typeof item !== "object" || Array.isArray(item)) {
      throw new ApiError(400, `Invalid metadata at index ${index}`);
    }

    const allowedKeys = ["alt", "isPrimary", "displayOrder"];

    if (Object.keys(item).some((key) => !allowedKeys.includes(key))) {
      throw new ApiError(400, `Unknown metadata field at index ${index}`);
    }

    const alt = item.alt ?? "";
    const isPrimary = item.isPrimary ?? false;
    const displayOrder = item.displayOrder ?? index;

    if (typeof alt !== "string" || alt.length > 200) {
      throw new ApiError(400, `Invalid alt text at index ${index}`);
    }

    if (typeof isPrimary !== "boolean") {
      throw new ApiError(400, `Invalid isPrimary at index ${index}`);
    }

    if (!Number.isInteger(displayOrder) || displayOrder < 0) {
      throw new ApiError(400, `Invalid displayOrder at index ${index}`);
    }

    return {
      alt: alt.trim(),
      isPrimary,
      displayOrder,
    };
  });

  if (normalized.filter((item) => item.isPrimary).length > 1) {
    throw new ApiError(400, "Only one image can be primary");
  }

  if (normalized.length && !normalized.some((item) => item.isPrimary)) {
    normalized[0].isPrimary = true;
  }

  return normalized;
};

export const mapReviewImages = (req, res, next) => {
  const files = Array.isArray(req.files) ? req.files : [];

  req.uploadedImages = files.map(
    (file) => `/uploads/reviews/${file.filename}`
  );

  next();
};

export const mapProductImages = (req, res, next) => {
  try {
    const files = Array.isArray(req.files) ? req.files : [];

    if (!files.length) return next();

    const metadata = parseImageMetadata(
      req.body.imageMetadata,
      files.length
    );

    req.body.images = files.map((file, index) => ({
      url: `/uploads/products/${file.filename}`,
      ...metadata[index],
    }));

    delete req.body.imageMetadata;

    next();
  } catch (error) {
    next(error);
  }
};

export default upload;
