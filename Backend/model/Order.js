const mongoose = require("mongoose");

const orderSchema = new mongoose.Schema(
  {
    // ==================================================
    // BUYER
    // ==================================================

    buyer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // ==================================================
    // SELLER
    // ==================================================

    seller: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // ==================================================
    // PRODUCT
    // ==================================================

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    // Product snapshot
    // Product future mein change/delete hone par
    // order ka basic data safe rahega.

    productName: {
      type: String,
      required: true,
      trim: true,
    },

    productPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    productImage: {
      type: String,
      default: "",
    },

    productCategory: {
      type: String,
      default: "",
    },

    // ==================================================
    // QUANTITY
    // ==================================================

    quantity: {
      type: Number,
      required: true,
      default: 1,
      min: 1,
    },

    // ==================================================
    // DELIVERY INFORMATION
    // ==================================================

    delivery: {
      fullName: {
        type: String,
        required: true,
        trim: true,
      },

      phone: {
        type: String,
        required: true,
        trim: true,
      },

      location: {
        type: String,
        required: true,
        trim: true,
      },

      latitude: {
        type: Number,
        default: null,
      },

      longitude: {
        type: Number,
        default: null,
      },
    },

    // ==================================================
    // ORDER STATUS
    // ==================================================

    status: {
      type: String,
      enum: [
        "Pending",
        "Accepted",
        "Rejected",
        "Delivered",
        "Cancelled",
      ],
      default: "Pending",
    },

    // ==================================================
    // DELIVERY RESPONSE
    // ==================================================

    deliveryResponse: {
      type: String,
      enum: ["Yes", "No"],
      default: "Yes",
    },
  },
  {
    timestamps: true,
  }
);

// ==================================================
// INDEXES
// ==================================================

orderSchema.index({
  buyer: 1,
  createdAt: -1,
});

orderSchema.index({
  seller: 1,
  createdAt: -1,
});

module.exports = mongoose.model("Order", orderSchema);