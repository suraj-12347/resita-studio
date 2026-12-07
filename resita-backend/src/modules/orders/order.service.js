
import mongoose from "mongoose";
import { randomBytes } from "node:crypto";

import Address from "../../models/Address.model.js";
import Cart from "../../models/Cart.model.js";
import InventoryMovement from "../../models/InventoryMovement.model.js";
import Order from "../../models/Order.model.js";
import Payment from "../../models/Payment.model.js";
import Product from "../../models/Product.model.js";
import ApiError from "../../utils/ApiError.js";
import { reserveCouponForOrder, releaseCouponForOrder } from "../coupons/coupon.service.js";
import { notifyOrderPlaced, notifyOrderStatusChanged } from "../notifications/notification.service.js";

const createOrderNumber = () =>
  `RES-${Date.now()}-${randomBytes(3).toString("hex").toUpperCase()}`;

const getPrimaryImage = (product) =>
  product.images?.find((image) => image.isPrimary)?.url ??
  product.images?.[0]?.url ??
  null;

const getOwnedAddress = async (userId, addressId, session) => {
  const address = await Address.findOne({
    _id: addressId,
    user: userId,
  })
    .session(session)
    .lean();

  if (!address) {
    throw new ApiError(404, "Delivery address not found");
  }

  return {
    recipientName: address.recipientName,
    phone: address.phone,
    addressLine1: address.addressLine1,
    addressLine2: address.addressLine2 || "",
    landmark: address.landmark || "",
    city: address.city,
    state: address.state,
    pincode: address.pincode,
    country: address.country || "India",
  };
};

const getPurchasableProduct = async (productId, session) => {
  const product = await Product.findOne({
    _id: productId,
    isActive: true,
    isPublished: true,
    deletedAt: null,
  }).session(session);

  if (!product) {
    throw new ApiError(
      409,
      "A product in your cart is no longer available"
    );
  }

  return product;
};

const resolveOrderItem = async (cartItem, session) => {
  const product = await getPurchasableProduct(
    cartItem.product,
    session
  );

  let variant = null;

  if (product.hasVariants) {
    if (!cartItem.variantId) {
      throw new ApiError(
        400,
        `Please select a variant for "${product.name}"`
      );
    }

    variant = product.variants.id(String(cartItem.variantId));

    if (!variant || !variant.isActive) {
      throw new ApiError(
        409,
        `Selected variant for "${product.name}" is unavailable`
      );
    }
  } else if (cartItem.variantId) {
    throw new ApiError(
      400,
      `Unexpected variant selected for "${product.name}"`
    );
  }

  const stock = variant ? variant.stock : product.stock;

  if (stock < cartItem.quantity) {
    throw new ApiError(
      409,
      `Insufficient stock for "${product.name}". Available: ${stock}`
    );
  }

  const options = product.customizationOptions || [];
  const savedCustomizations = cartItem.customizations || [];
  const submittedIds = new Set();
  const customizationMap = {};

  for (const saved of savedCustomizations) {
    const optionId = String(saved.optionId);

    if (submittedIds.has(optionId)) {
      throw new ApiError(
        400,
        `Duplicate customization found for "${product.name}"`
      );
    }

    submittedIds.add(optionId);

    const option = options.id(optionId);

    if (!option || !["text", "select"].includes(option.type)) {
      throw new ApiError(
        409,
        `A customization option for "${product.name}" is no longer valid`
      );
    }

    const value = String(saved.value || "").trim();

    if (!value) {
      throw new ApiError(
        400,
        `Customization "${option.name}" cannot be empty`
      );
    }

    if (
      option.type === "text" &&
      option.maxLength &&
      value.length > option.maxLength
    ) {
      throw new ApiError(
        400,
        `"${option.name}" exceeds its maximum length`
      );
    }

    if (
      option.type === "select" &&
      !option.options.includes(value)
    ) {
      throw new ApiError(
        409,
        `Selected value for "${option.name}" is no longer available`
      );
    }

    customizationMap[option.name] = value;
  }

  for (const option of options) {
    if (
      option.required &&
      !submittedIds.has(String(option._id))
    ) {
      throw new ApiError(
        400,
        `Required customization "${option.name}" is missing for "${product.name}"`
      );
    }

    if (option.required && option.type === "image") {
      throw new ApiError(
        400,
        `Required image customization for "${product.name}" is not supported yet`
      );
    }
  }

  const unitPrice = variant ? variant.price : product.price;

  return {
    product,
    variant,
    quantity: cartItem.quantity,
    totalPrice: unitPrice * cartItem.quantity,

    orderItem: {
      product: product._id,
      variantId: variant ? String(variant._id) : null,
      productName: product.name,
      sku: variant?.sku || product.sku,
      image: getPrimaryImage(product),
      variantName: variant?.name || null,
      customization: customizationMap,
      quantity: cartItem.quantity,
      unitPrice,
      totalPrice: unitPrice * cartItem.quantity,
    },
  };
};

// Atomically reserve stock inside the active transaction.
const reserveStock = async ({
  product,
  variant,
  quantity,
  session,
}) => {
  let filter;
  let update;
  let projection;

  if (variant) {
    filter = {
      _id: product._id,
      isActive: true,
      isPublished: true,
      deletedAt: null,
      variants: {
        $elemMatch: {
          _id: variant._id,
          isActive: true,
          stock: { $gte: quantity },
        },
      },
    };

    update = {
      $inc: {
        "variants.$.stock": -quantity,
        stock: -quantity,
      },
    };

    projection = {
      stock: 1,
      variants: {
        $elemMatch: { _id: variant._id },
      },
    };
  } else {
    filter = {
      _id: product._id,
      isActive: true,
      isPublished: true,
      deletedAt: null,
      hasVariants: false,
      stock: { $gte: quantity },
    };

    update = {
      $inc: { stock: -quantity },
    };

    projection = { stock: 1 };
  }

  const before = await Product.findOneAndUpdate(
    filter,
    update,
    {
      returnDocument: "before",
      projection,
      session,
    }
  );

  if (!before) {
    throw new ApiError(
      409,
      `Stock changed while placing the order for "${product.name}". Please refresh your cart.`
    );
  }

  const previousStock = variant
    ? before.variants?.[0]?.stock
    : before.stock;

  return {
    productId: product._id,
    variantId: variant ? String(variant._id) : null,
    quantity,
    previousStock,
    newStock: previousStock - quantity,
  };
};

// CREATE ORDER
export const createOrder = async (userId, payload) => {
  if (!mongoose.isValidObjectId(userId)) {
    throw new ApiError(401, "Invalid authenticated user");
  }

  if (!["cod", "razorpay"].includes(payload.paymentMethod)) {
    throw new ApiError(400, "Invalid payment method");
  }

  const session = await mongoose.startSession();
  let result;

  try {
    await session.withTransaction(async () => {
      const cart = await Cart.findOne({
        user: userId,
      }).session(session);

      if (!cart || cart.items.length === 0) {
        throw new ApiError(400, "Your cart is empty");
      }

      const shippingAddress = await getOwnedAddress(
        userId,
        payload.addressId,
        session
      );

      // Capture original cart line IDs before cart modification.
      const cartItemIds = cart.items.map((item) => item._id);

      const resolvedItems = [];

      for (const cartItem of cart.items) {
        resolvedItems.push(
          await resolveOrderItem(cartItem, session)
        );
      }

      const subtotal = resolvedItems.reduce(
        (sum, item) => sum + item.totalPrice,
        0
      );

      // Shipping and tax rules are not configured yet. Coupon discount is
      // recalculated from the database cart inside this transaction.
      let discount = 0;
      const shippingCharge = 0;
      const tax = 0;

      let totalAmount = subtotal - discount + shippingCharge + tax;

      // STEP 1: Create order first.
      const [createdOrder] = await Order.create(
        [
          {
            orderNumber: createOrderNumber(),
            user: userId,
            items: resolvedItems.map(
              (item) => item.orderItem
            ),
            cartItemIds,
            shippingAddress,
            subtotal,
            discount,
            shippingCharge,
            tax,
            totalAmount,
            paymentMethod: payload.paymentMethod,
            paymentStatus: "pending",
            orderStatus:
              payload.paymentMethod === "cod"
                ? "confirmed"
                : "pending_payment",
            notes: payload.notes || "",
          },
        ],
        { session }
      );

      // STEP 1.5: Reserve the coupon against this order in the same transaction.
      if (payload.couponCode) {
        const couponReservation = await reserveCouponForOrder({
          userId,
          code: payload.couponCode,
          orderId: createdOrder._id,
          paymentMethod: payload.paymentMethod,
          session,
        });

        discount = couponReservation.discount;
        totalAmount = subtotal - discount + shippingCharge + tax;

        if (totalAmount < 0) {
          throw new ApiError(400, "Order total cannot be negative");
        }

        createdOrder.coupon = couponReservation.coupon;
        createdOrder.couponCode = couponReservation.couponCode;
        createdOrder.discount = discount;
        createdOrder.totalAmount = totalAmount;
        await createdOrder.save({ session });
      }

      // STEP 2: Reserve stock and link movements to this order.
      for (const item of resolvedItems) {
        const reservation = await reserveStock({
          product: item.product,
          variant: item.variant,
          quantity: item.quantity,
          session,
        });

        await InventoryMovement.create(
          [
            {
              product: reservation.productId,
              variantId: reservation.variantId,
              movementType: "order_placed",
              quantity: reservation.quantity,
              previousStock: reservation.previousStock,
              newStock: reservation.newStock,
              reason: `Stock reserved for order: ${createdOrder.orderNumber}`,
              order: createdOrder._id,
              performedBy: userId,
            },
          ],
          { session }
        );
      }

      // STEP 3: Create payment record.
      const [createdPayment] = await Payment.create(
        [
          {
            order: createdOrder._id,
            user: userId,
            method: payload.paymentMethod,
            gateway:
              payload.paymentMethod === "razorpay"
                ? "razorpay"
                : "none",
            amount: totalAmount,
            currency: "INR",
            status: "pending",
          },
        ],
        { session }
      );

      let cartCleared = false;

      // COD order clears cart immediately.
      // Razorpay cart items stay until payment succeeds.
      if (payload.paymentMethod === "cod") {
        cart.items = [];
        await cart.save({ session });
        cartCleared = true;
      }

      result = {
        order: createdOrder,
        payment: {
          _id: createdPayment._id,
          method: createdPayment.method,
          gateway: createdPayment.gateway,
          amount: createdPayment.amount,
          currency: createdPayment.currency,
          status: createdPayment.status,
        },
        cartCleared,
      };
    });

    // Notifications run only after the order transaction commits. Delivery failure
    // must never roll back a successfully created order.
    try {
      await notifyOrderPlaced(result.order);
    } catch (error) {
      console.error("Order placed notification dispatch failed:", error.message);
    }
    return result;
  } finally {
    await session.endSession();
  }
};

// GET MY ORDERS
export const getMyOrders = async (userId, query) => {
  const filter = { user: userId };

  if (query.status) {
    filter.orderStatus = query.status;
  }

  if (query.paymentStatus) {
    filter.paymentStatus = query.paymentStatus;
  }

  const skip = (query.page - 1) * query.limit;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),

    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
      hasNextPage: query.page * query.limit < total,
      hasPreviousPage: query.page > 1,
    },
  };
};

// GET MY SINGLE ORDER
export const getMyOrderById = async (userId, orderId) => {
  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  }).lean();

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  const payment = await Payment.findOne({
    order: order._id,
    user: userId,
  })
    .select(
      "method gateway amount currency status failureReason paidAt refundedAmount refundedAt createdAt"
    )
    .sort({ createdAt: -1 })
    .lean();

  return {
    order,
    payment,
  };
};

// CANCEL MY ORDER
export const cancelMyOrder = async (
  userId,
  orderId,
  reason
) => {
  const session = await mongoose.startSession();
  let cancelledOrder;

  try {
    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: orderId,
        user: userId,
      }).session(session);

      if (!order) {
        throw new ApiError(404, "Order not found");
      }

      const cancellableStatuses = [
        "pending",
        "pending_payment",
        "confirmed",
      ];

      if (
        !cancellableStatuses.includes(order.orderStatus) ||
        !["pending", "failed"].includes(order.paymentStatus)
      ) {
        throw new ApiError(
          409,
          "This order can no longer be cancelled. Only unpaid pending or confirmed orders can be cancelled."
        );
      }

      order.orderStatus = "cancelled";
      order.cancelReason = reason;
      order.cancelledAt = new Date();

      await order.save({ session });

      // Release a Razorpay coupon reservation when an unpaid order is cancelled.
      await releaseCouponForOrder(order._id, session);

      // Restore reserved stock and record movements.
      for (const item of order.items) {
        const product = await Product.findById(
          item.product
        ).session(session);

        if (!product) continue;

        let filter;
        let update;
        let projection;

        if (item.variantId) {
          const variant = product.variants.id(
            item.variantId
          );

          if (!variant) continue;

          filter = {
            _id: product._id,
            variants: {
              $elemMatch: {
                _id: item.variantId,
              },
            },
          };

          update = {
            $inc: {
              "variants.$.stock": item.quantity,
              stock: item.quantity,
            },
          };

          projection = {
            stock: 1,
            variants: {
              $elemMatch: {
                _id: item.variantId,
              },
            },
          };
        } else {
          filter = {
            _id: product._id,
          };

          update = {
            $inc: {
              stock: item.quantity,
            },
          };

          projection = {
            stock: 1,
          };
        }

        const before = await Product.findOneAndUpdate(
          filter,
          update,
          {
            returnDocument: "before",
            projection,
            session,
          }
        );

        if (!before) continue;

        const previousStock = item.variantId
          ? before.variants?.[0]?.stock
          : before.stock;

        const newStock = previousStock + item.quantity;

        await InventoryMovement.create(
          [
            {
              product: product._id,
              variantId: item.variantId || null,
              movementType: "order_cancelled",
              quantity: item.quantity,
              previousStock,
              newStock,
              reason: `Restocked after order cancellation: ${order.orderNumber}`,
              order: order._id,
              performedBy: userId,
            },
          ],
          { session }
        );
      }

      cancelledOrder = order;
    });

    return cancelledOrder;
  } finally {
    await session.endSession();
  }
};

// GET ALL ORDERS (ADMIN)
export const getAllOrders = async (query) => {
  const filter = {};

  if (query.status) {
    filter.orderStatus = query.status;
  }

  if (query.paymentStatus) {
    filter.paymentStatus = query.paymentStatus;
  }

  const skip = (query.page - 1) * query.limit;

  const [orders, total] = await Promise.all([
    Order.find(filter)
      .populate("user", "name email phone")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(query.limit)
      .lean(),

    Order.countDocuments(filter),
  ]);

  return {
    orders,
    pagination: {
      total,
      page: query.page,
      limit: query.limit,
      totalPages: Math.ceil(total / query.limit),
      hasNextPage: query.page * query.limit < total,
      hasPreviousPage: query.page > 1,
    },
  };
};

// ORDER STATUS TRANSITIONS
const allowedTransitions = {
  pending: ["confirmed"],
  confirmed: ["processing"],
  processing: ["shipped"],
  shipped: ["out_for_delivery", "delivered"],
  out_for_delivery: ["delivered"],
  delivered: ["returned"],
  cancelled: [],
  returned: [],
};

// UPDATE ORDER STATUS (ADMIN)
export const updateOrderStatus = async (
  orderId,
  payload
) => {
  const order = await Order.findById(orderId);

  if (!order) {
    throw new ApiError(404, "Order not found");
  }

  if (
    !allowedTransitions[order.orderStatus]?.includes(
      payload.status
    )
  ) {
    throw new ApiError(
      409,
      `Invalid order status transition: ${order.orderStatus} -> ${payload.status}`
    );
  }

  order.orderStatus = payload.status;

  if (payload.trackingNumber !== undefined) {
    order.trackingNumber = payload.trackingNumber;
  }

  if (payload.shippingProvider !== undefined) {
    order.shippingProvider = payload.shippingProvider;
  }

  if (payload.status === "delivered") {
    order.deliveredAt = new Date();
  }

  await order.save();

  // Only shipped/delivered transitions trigger customer status notifications.
  try {
    await notifyOrderStatusChanged(order, payload.status);
  } catch (error) {
    console.error(`Order ${payload.status} notification dispatch failed:`, error.message);
  }

  return order;
};
