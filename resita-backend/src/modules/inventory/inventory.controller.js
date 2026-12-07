import {
  adjustInventory,
  getInventoryOverview,
  getProductInventory,
  listInventoryMovements,
} from "./inventory.service.js";

export const inventoryOverviewController = async (req, res) => {
  const data = await getInventoryOverview();
  res.status(200).json({ success: true, message: "Inventory overview fetched successfully", data });
};

export const productInventoryController = async (req, res) => {
  const data = await getProductInventory(req.validated.params.productId);
  res.status(200).json({ success: true, message: "Product inventory fetched successfully", data });
};

export const inventoryMovementsController = async (req, res) => {
  const data = await listInventoryMovements(req.validated.query);
  res.status(200).json({ success: true, message: "Inventory movements fetched successfully", data });
};

export const adjustInventoryController = async (req, res) => {
  const data = await adjustInventory(req.validated.body, req.auth.userId);
  res.status(200).json({ success: true, message: "Inventory updated successfully", data });
};
