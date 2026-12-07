import mongoose from "mongoose";
import Address from "../../models/Address.model.js";
import ApiError from "../../utils/ApiError.js";

const ensureValidUserId = (userId) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(401, "Invalid authenticated user");
  }
};

const findOwnedAddress = async (userId, addressId) => {
  const address = await Address.findOne({ _id: addressId, user: userId });

  if (!address) {
    throw new ApiError(404, "Address not found");
  }

  return address;
};

export const getAddresses = async (userId) => {
  ensureValidUserId(userId);

  const addresses = await Address.find({ user: userId })
    .sort({ isDefault: -1, createdAt: -1 });

  return addresses;
};

export const getAddressById = async (userId, addressId) => {
  ensureValidUserId(userId);
  return findOwnedAddress(userId, addressId);
};

export const createAddress = async (userId, payload) => {
  ensureValidUserId(userId);

  const existingCount = await Address.countDocuments({ user: userId });
  const shouldBeDefault = payload.isDefault === true || existingCount === 0;

  // The Address model has a partial unique index allowing only one default
  // address per user. Unset the old default before setting a new one.
  if (shouldBeDefault) {
    await Address.updateMany(
      { user: userId, isDefault: true },
      { $set: { isDefault: false } }
    );
  }

  const address = await Address.create({
    ...payload,
    user: userId,
    isDefault: shouldBeDefault,
  });

  return address;
};

export const updateAddress = async (userId, addressId, payload) => {
  ensureValidUserId(userId);

  const address = await findOwnedAddress(userId, addressId);

  if (payload.isDefault === true) {
    await Address.updateMany(
      { user: userId, isDefault: true, _id: { $ne: addressId } },
      { $set: { isDefault: false } }
    );
  }

  Object.assign(address, payload);
  await address.save();

  return address;
};

export const setDefaultAddress = async (userId, addressId) => {
  ensureValidUserId(userId);

  const address = await findOwnedAddress(userId, addressId);

  await Address.updateMany(
    { user: userId, isDefault: true, _id: { $ne: addressId } },
    { $set: { isDefault: false } }
  );

  address.isDefault = true;
  await address.save();

  return address;
};

export const deleteAddress = async (userId, addressId) => {
  ensureValidUserId(userId);

  const address = await findOwnedAddress(userId, addressId);
  const wasDefault = address.isDefault;

  await Address.deleteOne({ _id: addressId, user: userId });

  // If the default address is deleted, promote the most recently added
  // remaining address so the user does not unexpectedly end up without one.
  if (wasDefault) {
    const nextAddress = await Address.findOne({ user: userId })
      .sort({ createdAt: -1 });

    if (nextAddress) {
      nextAddress.isDefault = true;
      await nextAddress.save();
    }
  }

  return { deletedAddressId: String(addressId) };
};
