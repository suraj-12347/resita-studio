import User from "../../models/User.model.js";
import ApiError from "../../utils/ApiError.js";

const USER_PUBLIC_FIELDS =
  "_id name email phone avatar role status isEmailVerified isPhoneVerified marketingConsent marketingConsentAt createdAt updatedAt";

const serializeUser = (user) => ({
  id: String(user._id),
  name: user.name,
  email: user.email || null,
  phone: user.phone || null,
  avatar: user.avatar || null,
  role: user.role,
  status: user.status,
  isEmailVerified: user.isEmailVerified,
  isPhoneVerified: user.isPhoneVerified,
  marketingConsent: user.marketingConsent,
  marketingConsentAt: user.marketingConsentAt || null,
  createdAt: user.createdAt,
  updatedAt: user.updatedAt,
});

export const getUserProfile = async (userId) => {
  const user = await User.findOne({
    _id: userId,
    status: "active",
  }).select(USER_PUBLIC_FIELDS);

  if (!user) {
    throw new ApiError(404, "User not found");
  }

  return serializeUser(user);
};

export const updateUserProfile = async (userId, updates) => {
  const allowedUpdates = {};

  if (Object.hasOwn(updates, "name")) {
    allowedUpdates.name = updates.name;
  }

  if (Object.hasOwn(updates, "avatar")) {
    allowedUpdates.avatar = updates.avatar;
  }

  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      status: "active",
    },
    {
      $set: allowedUpdates,
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).select(USER_PUBLIC_FIELDS);

  if (!user) {
    throw new ApiError(404, "User not found or account unavailable");
  }

  return serializeUser(user);
};

export const updateMarketingPreferences = async (
  userId,
  marketingConsent
) => {
  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      status: "active",
    },
    {
      $set: {
        marketingConsent,
        marketingConsentAt: marketingConsent ? new Date() : null,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).select(USER_PUBLIC_FIELDS);

  if (!user) {
    throw new ApiError(404, "User not found or account unavailable");
  }

  return serializeUser(user);
};

export const deleteUserAccount = async (userId) => {
  const user = await User.findOneAndUpdate(
    {
      _id: userId,
      status: "active",
    },
    {
      $set: {
        status: "deleted",
        marketingConsent: false,
        marketingConsentAt: null,
      },
    },
    {
      returnDocument: "after",
      runValidators: true,
    }
  ).select("_id");

  if (!user) {
    throw new ApiError(404, "User not found or account unavailable");
  }

  return {
    deleted: true,
    userId: String(user._id),
  };
};
