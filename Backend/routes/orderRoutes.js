const express = require("express");
const mongoose = require("mongoose");

const router = express.Router();

const Order = require("../model/Order");
const Product = require("../model/Product");
const User = require("../model/User");

// ==================================================
// HELPER - VALIDATE OBJECT ID
// ==================================================

const isValidId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// ==================================================
// BUYER CREATE ORDER
// ==================================================

router.post("/create", async (req, res) => {
  try {
    const {
      buyerId,
      productId,
      quantity,
      deliveryLocation,
      latitude,
      longitude,
    } = req.body;

    // ==================================================
    // REQUIRED
    // ==================================================

    if (!buyerId || !productId) {
      return res.status(400).json({
        success: false,
        message: "Buyer and Product are required",
      });
    }

    if (!isValidId(buyerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid buyer ID",
      });
    }

    if (!isValidId(productId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product ID",
      });
    }

    // ==================================================
    // FIND BUYER
    // ==================================================

    const buyer = await User.findById(buyerId);

    if (!buyer) {
      return res.status(404).json({
        success: false,
        message: "Buyer not found",
      });
    }

    if (buyer.role !== "buyer") {
      return res.status(403).json({
        success: false,
        message: "Only buyer can place an order",
      });
    }

    // ==================================================
    // BUYER DATA CHECK
    // ==================================================

    if (!buyer.fullName) {
      return res.status(400).json({
        success: false,
        message: "Buyer name is missing",
      });
    }

    if (!buyer.phone) {
      return res.status(400).json({
        success: false,
        message: "Buyer phone number is missing",
      });
    }

    // ==================================================
    // FIND PRODUCT
    // ==================================================

    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({
        success: false,
        message: "Product not found",
      });
    }

    // ==================================================
    // FIND PRODUCT SELLER
    // ==================================================

    if (!product.seller) {
      return res.status(400).json({
        success: false,
        message: "Product seller not found",
      });
    }

    if (!isValidId(product.seller)) {
      return res.status(400).json({
        success: false,
        message: "Invalid product seller ID",
      });
    }

    const seller = await User.findById(product.seller);

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Product seller not found",
      });
    }

    if (seller.role !== "seller") {
      return res.status(400).json({
        success: false,
        message: "Product owner is not a seller",
      });
    }

    // ==================================================
    // PREVENT SELLER BUYING OWN PRODUCT
    // ==================================================

    if (
      buyer._id.toString() ===
      seller._id.toString()
    ) {
      return res.status(400).json({
        success: false,
        message: "You cannot order your own product",
      });
    }

    // ==================================================
    // DELIVERY LOCATION
    // ==================================================

    const cleanDeliveryLocation =
      typeof deliveryLocation === "string"
        ? deliveryLocation.trim()
        : "";

    const finalLocation =
      cleanDeliveryLocation || buyer.location;

    if (!finalLocation) {
      return res.status(400).json({
        success: false,
        message: "Delivery location is required",
      });
    }

    // ==================================================
    // GPS LATITUDE
    // ==================================================

    let finalLatitude = null;

    if (
      latitude !== undefined &&
      latitude !== null &&
      latitude !== ""
    ) {
      const parsedLatitude = Number(latitude);

      if (
        !Number.isNaN(parsedLatitude) &&
        parsedLatitude >= -90 &&
        parsedLatitude <= 90
      ) {
        finalLatitude = parsedLatitude;
      }
    }

    // ==================================================
    // GPS LONGITUDE
    // ==================================================

    let finalLongitude = null;

    if (
      longitude !== undefined &&
      longitude !== null &&
      longitude !== ""
    ) {
      const parsedLongitude = Number(longitude);

      if (
        !Number.isNaN(parsedLongitude) &&
        parsedLongitude >= -180 &&
        parsedLongitude <= 180
      ) {
        finalLongitude = parsedLongitude;
      }
    }

    // ==================================================
    // QUANTITY
    // ==================================================

    const parsedQuantity = Number(quantity);

    const finalQuantity =
      Number.isInteger(parsedQuantity) &&
      parsedQuantity > 0
        ? parsedQuantity
        : 1;

    // ==================================================
    // CREATE ORDER
    // ==================================================

    const order = await Order.create({
      buyer: buyer._id,

      // IMPORTANT:
      // Product jis seller ka hai,
      // order usi seller ko jayega.
      seller: seller._id,

      product: product._id,

      // Product snapshot
      productName: product.name || "Product",
      productPrice: Number(product.price || 0),
      productImage: product.image || "",
      productCategory: product.category || "",

      quantity: finalQuantity,

      delivery: {
        fullName: buyer.fullName,
        phone: buyer.phone,
        location: finalLocation,
        latitude: finalLatitude,
        longitude: finalLongitude,
      },

      status: "Pending",
      deliveryResponse: "Yes",
    });

    // ==================================================
    // RESPONSE
    // ==================================================

    return res.status(201).json({
      success: true,
      message: "Order placed successfully",
      order,
    });
  } catch (error) {
    console.error("Order Create Error:", error);

    return res.status(500).json({
      success: false,
      message: "Order create nahi hua",
    });
  }
});

// ==================================================
// SELLER ORDERS
// ==================================================

router.get("/seller/:sellerId", async (req, res) => {
  try {
    const { sellerId } = req.params;

    if (!isValidId(sellerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller ID",
      });
    }

    // ==================================================
    // FIND SELLER
    // ==================================================

    const seller = await User.findById(sellerId);

    if (!seller) {
      return res.status(404).json({
        success: false,
        message: "Seller not found",
      });
    }

    if (seller.role !== "seller") {
      return res.status(403).json({
        success: false,
        message: "Only seller can view seller orders",
      });
    }

    // ==================================================
    // FIND SELLER ORDERS
    // ==================================================

    const orders = await Order.find({
      seller: sellerId,
    })
      .populate(
        "buyer",
        "fullName phone location email"
      )
      .populate(
        "product",
        "name image price category seller"
      )
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Seller Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Orders fetch nahi hue",
    });
  }
});

// ==================================================
// SELLER UPDATE ORDER STATUS
// ==================================================

router.put("/:id", async (req, res) => {
  try {
    const { status, sellerId } = req.body;
    const { id } = req.params;

    const allowedStatuses = [
      "Pending",
      "Accepted",
      "Rejected",
      "Delivered",
      "Cancelled",
    ];

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (!sellerId) {
      return res.status(400).json({
        success: false,
        message: "Seller ID is required",
      });
    }

    if (!isValidId(sellerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid seller ID",
      });
    }

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: "Invalid status",
      });
    }

    // ==================================================
    // FIND ORDER
    // ==================================================

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // ==================================================
    // SELLER SECURITY
    // ==================================================

    if (
      order.seller.toString() !==
      sellerId.toString()
    ) {
      return res.status(403).json({
        success: false,
        message: "You cannot update this order",
      });
    }

    // ==================================================
    // STATUS TRANSITIONS
    // ==================================================

    const currentStatus = order.status;

    const validTransitions = {
      Pending: ["Accepted", "Rejected"],
      Accepted: ["Delivered"],
      Rejected: [],
      Delivered: [],
      Cancelled: [],
    };

    if (
      !validTransitions[currentStatus]?.includes(
        status
      )
    ) {
      return res.status(400).json({
        success: false,
        message: `Order cannot change from ${currentStatus} to ${status}`,
      });
    }

    // ==================================================
    // UPDATE
    // ==================================================

    order.status = status;

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order status updated",
      order,
    });
  } catch (error) {
    console.error("Status Update Error:", error);

    return res.status(500).json({
      success: false,
      message: "Status update nahi hua",
    });
  }
});

// ==================================================
// BUYER CANCEL ORDER
// ==================================================

router.put("/cancel/:id", async (req, res) => {
  try {
    const { buyerId } = req.body;
    const { id } = req.params;

    if (!buyerId) {
      return res.status(400).json({
        success: false,
        message: "Buyer ID is required",
      });
    }

    if (!isValidId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID",
      });
    }

    if (!isValidId(buyerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid buyer ID",
      });
    }

    // ==================================================
    // FIND ORDER
    // ==================================================

    const order = await Order.findOne({
      _id: id,
      buyer: buyerId,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    // ==================================================
    // ONLY PENDING CAN CANCEL
    // ==================================================

    if (order.status !== "Pending") {
      return res.status(400).json({
        success: false,
        message:
          "Only Pending orders can be cancelled",
      });
    }

    // ==================================================
    // CANCEL
    // ==================================================

    order.status = "Cancelled";

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      order,
    });
  } catch (error) {
    console.error("Cancel Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Order cancel nahi hua",
    });
  }
});

// ==================================================
// BUYER MY ORDERS
// ==================================================

router.get("/buyer/:buyerId", async (req, res) => {
  try {
    const { buyerId } = req.params;

    if (!isValidId(buyerId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid buyer ID",
      });
    }

    // ==================================================
    // FIND BUYER
    // ==================================================

    const buyer = await User.findById(buyerId);

    if (!buyer) {
      return res.status(404).json({
        success: false,
        message: "Buyer not found",
      });
    }

    if (buyer.role !== "buyer") {
      return res.status(403).json({
        success: false,
        message: "Only buyer can view buyer orders",
      });
    }

    // ==================================================
    // FIND ORDERS
    // ==================================================

    const orders = await Order.find({
      buyer: buyerId,
    })
      .populate(
        "product",
        "name image price category"
      )
      .populate(
        "seller",
        "fullName phone location email"
      )
      .sort({
        createdAt: -1,
      });

    return res.status(200).json({
      success: true,
      orders,
    });
  } catch (error) {
    console.error("Buyer Orders Error:", error);

    return res.status(500).json({
      success: false,
      message: "Buyer orders fetch nahi hue",
    });
  }
});

module.exports = router;