import {
  createAddress,
  deleteAddress,
  getAddressById,
  getAddresses,
  setDefaultAddress,
  updateAddress,
} from "./address.service.js";

export const createAddressController = async (req, res) => {
  const address = await createAddress(req.auth.userId, req.validated.body);

  res.status(201).json({
    success: true,
    message: "Address created successfully",
    data: { address },
  });
};

export const getAddressesController = async (req, res) => {
  const addresses = await getAddresses(req.auth.userId);

  res.status(200).json({
    success: true,
    message: "Addresses fetched successfully",
    data: {
      addresses,
      count: addresses.length,
    },
  });
};

export const getAddressByIdController = async (req, res) => {
  const address = await getAddressById(
    req.auth.userId,
    req.validated.params.addressId
  );

  res.status(200).json({
    success: true,
    message: "Address fetched successfully",
    data: { address },
  });
};

export const updateAddressController = async (req, res) => {
  const address = await updateAddress(
    req.auth.userId,
    req.validated.params.addressId,
    req.validated.body
  );

  res.status(200).json({
    success: true,
    message: "Address updated successfully",
    data: { address },
  });
};

export const setDefaultAddressController = async (req, res) => {
  const address = await setDefaultAddress(
    req.auth.userId,
    req.validated.params.addressId
  );

  res.status(200).json({
    success: true,
    message: "Default address updated successfully",
    data: { address },
  });
};

export const deleteAddressController = async (req, res) => {
  const result = await deleteAddress(
    req.auth.userId,
    req.validated.params.addressId
  );

  res.status(200).json({
    success: true,
    message: "Address deleted successfully",
    data: result,
  });
};
