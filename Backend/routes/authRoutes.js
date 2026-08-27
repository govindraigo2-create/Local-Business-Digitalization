const express = require("express");
const bcrypt = require("bcryptjs");

const User = require("../model/User");

const router = express.Router();

// ==================================================
// SIGNUP
// ==================================================

router.post("/signup", async (req, res) => {
  try {
    const {
      fullName,
      email,
      phone,
      location,
      latitude,
      longitude,
      password,
      role,
    } = req.body;

    // ================= REQUIRED =================

    if (
      !fullName ||
      !email ||
      !phone ||
      !location ||
      !password ||
      !role
    ) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // ================= ROLE CHECK =================

    if (!["buyer", "seller"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role",
      });
    }

    // ================= COORDINATE VALIDATION =================

    let validLatitude = null;
    let validLongitude = null;

    if (
      latitude !== undefined &&
      latitude !== null &&
      latitude !== ""
    ) {
      validLatitude = Number(latitude);

      if (
        Number.isNaN(validLatitude) ||
        validLatitude < -90 ||
        validLatitude > 90
      ) {
        return res.status(400).json({
          message: "Invalid latitude",
        });
      }
    }

    if (
      longitude !== undefined &&
      longitude !== null &&
      longitude !== ""
    ) {
      validLongitude = Number(longitude);

      if (
        Number.isNaN(validLongitude) ||
        validLongitude < -180 ||
        validLongitude > 180
      ) {
        return res.status(400).json({
          message: "Invalid longitude",
        });
      }
    }

    // ================= EMAIL CHECK =================

    const existingUser = await User.findOne({
      email: email.toLowerCase().trim(),
    });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already registered",
      });
    }

    // ================= PASSWORD HASH =================

    const hashedPassword = await bcrypt.hash(password, 10);

    // ================= CREATE USER =================

    const user = await User.create({
      fullName: fullName.trim(),
      email: email.toLowerCase().trim(),
      phone: phone.trim(),
      location: location.trim(),
      latitude: validLatitude,
      longitude: validLongitude,
      password: hashedPassword,
      role,
    });

    // ================= RESPONSE =================

    res.status(201).json({
      message: "Account created successfully",

      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        location: user.location,
        latitude: user.latitude,
        longitude: user.longitude,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Signup Error:", error);

    res.status(500).json({
      message: "Server error",
    });
  }
});

module.exports = router;