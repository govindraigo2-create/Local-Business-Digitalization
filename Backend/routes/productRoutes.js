const express = require("express");
const Product = require("../model/Product");
const User = require("../model/User");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const router = express.Router();

// ==================================================
// UPLOAD FOLDER
// ==================================================

const uploadDir = path.join(__dirname, "../uploads");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, {
    recursive: true,
  });
}

// ==================================================
// MULTER STORAGE
// ==================================================

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    const filename =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      extension;

    cb(null, filename);
  },
});

// ==================================================
// MULTER
// ==================================================

const upload = multer({
  storage,

  limits: {
    fileSize: 5 * 1024 * 1024,
  },

  fileFilter: (req, file, cb) => {
    const allowedMimeTypes = [
      "image/jpeg",
      "image/jpg",
      "image/png",
      "image/webp",
      "image/gif",
    ];

    if (allowedMimeTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(
        new Error(
          "Only JPG, JPEG, PNG, WEBP and GIF images are allowed."
        )
      );
    }
  },
});

// ==================================================
// HELPER - DELETE LOCAL IMAGE
// ==================================================

const deleteLocalImage = (imagePath) => {
  try {
    if (!imagePath) {
      return;
    }

    // External URL ko delete nahi karna
    if (
      imagePath.startsWith("http://") ||
      imagePath.startsWith("https://")
    ) {
      return;
    }

    const cleanPath = imagePath.replace(/^\/+/, "");

    const fullPath = path.join(
      __dirname,
      "..",
      cleanPath
    );

    if (fs.existsSync(fullPath)) {
      fs.unlinkSync(fullPath);
    }
  } catch (error) {
    console.log("Old image delete error:", error.message);
  }
};

// ==================================================
// ADD PRODUCT
// ==================================================

router.post(
  "/add",
  upload.single("image"),
  async (req, res) => {
    try {
      const {
        sellerId,
        name,
        description,
        price,
        category,
        imageUrl,
      } = req.body;

      // ==========================================
      // VALIDATION
      // ==========================================

      if (
        !sellerId ||
        !name ||
        !description ||
        !price ||
        !category
      ) {
        // Agar image upload hui hai aur baaki field missing hai
        // to uploaded file ko delete kar do
        if (req.file) {
          deleteLocalImage(
            `/uploads/${req.file.filename}`
          );
        }

        return res.status(400).json({
          success: false,
          message: "All fields are required",
        });
      }

      // ==========================================
      // IMAGE VALIDATION
      // ==========================================

      if (!req.file && !imageUrl) {
        return res.status(400).json({
          success: false,
          message: "Product image is required",
        });
      }

      // ==========================================
      // FIND SELLER
      // ==========================================

      const seller = await User.findById(sellerId);

      if (!seller) {
        if (req.file) {
          deleteLocalImage(
            `/uploads/${req.file.filename}`
          );
        }

        return res.status(404).json({
          success: false,
          message: "Seller not found",
        });
      }

      if (seller.role !== "seller") {
        if (req.file) {
          deleteLocalImage(
            `/uploads/${req.file.filename}`
          );
        }

        return res.status(403).json({
          success: false,
          message: "User is not a seller",
        });
      }

      // ==========================================
      // IMAGE PATH
      // ==========================================

      let imagePath = "";

      if (req.file) {
        imagePath = `/uploads/${req.file.filename}`;
      } else if (imageUrl) {
        imagePath = imageUrl.trim();
      }

      // ==========================================
      // SELLER LOCATION
      // ==========================================

      const sellerLocation = seller.location;

      if (!sellerLocation) {
        if (req.file) {
          deleteLocalImage(
            `/uploads/${req.file.filename}`
          );
        }

        return res.status(400).json({
          success: false,
          message:
            "Seller location not found. Please update seller profile.",
        });
      }

      // ==========================================
      // CREATE PRODUCT
      // ==========================================

      const product = await Product.create({
        seller: seller._id,
        name: name.trim(),
        description: description.trim(),
        price: Number(price),
        category: category.trim(),
        image: imagePath,
        location: sellerLocation,
      });

      // ==========================================
      // RESPONSE
      // ==========================================

      return res.status(201).json({
        success: true,
        message: "Product added successfully",
        product,
      });
    } catch (error) {
      console.error("Add Product Error:", error);

      // Agar MongoDB save nahi hua to uploaded file remove
      if (req.file) {
        deleteLocalImage(
          `/uploads/${req.file.filename}`
        );
      }

      return res.status(500).json({
        success: false,
        message:
          error.message || "Product add failed",
      });
    }
  }
);

// ==================================================
// GET ALL BUYER PRODUCTS
// ==================================================

router.get("/", async (req, res) => {
  try {
    const {
      location,
      category,
      search,
    } = req.query;

    const filter = {};

    // ==========================================
    // LOCATION
    // ==========================================

    if (location) {
      filter.location = {
        $regex: `^${location}$`,
        $options: "i",
      };
    }

    // ==========================================
    // CATEGORY
    // ==========================================

    if (
      category &&
      category !== "All"
    ) {
      filter.category = {
        $regex: `^${category}$`,
        $options: "i",
      };
    }

    // ==========================================
    // SEARCH
    // ==========================================

    if (search) {
      filter.name = {
        $regex: search,
        $options: "i",
      };
    }

    // ==========================================
    // FETCH
    // ==========================================

    const products = await Product.find(filter)
      .populate(
        "seller",
        "fullName phone location"
      )
      .sort({
        createdAt: -1,
      });

    return res.json({
      success: true,
      products,
    });
  } catch (error) {
    console.error(
      "Products Fetch Error:",
      error
    );

    return res.status(500).json({
      success: false,
      message: "Products fetch failed",
    });
  }
});

// ==================================================
// SELLER PRODUCTS
// IMPORTANT: THIS ROUTE MUST BE BEFORE /:id
// ==================================================

router.get(
  "/seller/:sellerId",
  async (req, res) => {
    try {
      const { sellerId } = req.params;

      if (!sellerId) {
        return res.status(400).json({
          success: false,
          message: "Seller ID is required",
        });
      }

      const products = await Product.find({
        seller: sellerId,
      }).sort({
        createdAt: -1,
      });

      return res.json({
        success: true,
        products,
      });
    } catch (error) {
      console.error(
        "Seller Products Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message:
          "Seller products fetch failed",
      });
    }
  }
);

// ==================================================
// SINGLE PRODUCT
// ==================================================

router.get(
  "/:id",
  async (req, res) => {
    try {
      const product =
        await Product.findById(
          req.params.id
        ).populate(
          "seller",
          "fullName phone location"
        );

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      return res.json({
        success: true,
        product,
      });
    } catch (error) {
      console.error(
        "Single Product Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Product fetch failed",
      });
    }
  }
);

// ==================================================
// EDIT PRODUCT
// Supports:
// 1. Normal text edit
// 2. New image file
// 3. Image URL
// ==================================================

router.put(
  "/:id",
  upload.single("image"),
  async (req, res) => {
    try {
      const {
        name,
        description,
        price,
        category,
        imageUrl,
      } = req.body;

      const existingProduct =
        await Product.findById(
          req.params.id
        );

      if (!existingProduct) {
        if (req.file) {
          deleteLocalImage(
            `/uploads/${req.file.filename}`
          );
        }

        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      const updateData = {};

      // ==========================================
      // TEXT FIELDS
      // ==========================================

      if (name !== undefined) {
        updateData.name = name.trim();
      }

      if (description !== undefined) {
        updateData.description =
          description.trim();
      }

      if (price !== undefined) {
        updateData.price = Number(price);
      }

      if (category !== undefined) {
        updateData.category =
          category.trim();
      }

      // ==========================================
      // NEW IMAGE FILE
      // ==========================================

      if (req.file) {
        const newImage =
          `/uploads/${req.file.filename}`;

        updateData.image = newImage;

        // Old local image delete
        deleteLocalImage(
          existingProduct.image
        );
      }

      // ==========================================
      // IMAGE URL
      // ==========================================

      else if (
        imageUrl !== undefined &&
        imageUrl.trim() !== ""
      ) {
        updateData.image =
          imageUrl.trim();
      }

      // ==========================================
      // UPDATE
      // ==========================================

      const product =
        await Product.findByIdAndUpdate(
          req.params.id,
          updateData,
          {
            new: true,
            runValidators: true,
          }
        );

      return res.json({
        success: true,
        message:
          "Product updated successfully",
        product,
      });
    } catch (error) {
      console.error(
        "Update Product Error:",
        error
      );

      if (req.file) {
        deleteLocalImage(
          `/uploads/${req.file.filename}`
        );
      }

      return res.status(500).json({
        success: false,
        message:
          error.message || "Update failed",
      });
    }
  }
);

// ==================================================
// DELETE PRODUCT
// ==================================================

router.delete(
  "/:id",
  async (req, res) => {
    try {
      const product =
        await Product.findById(
          req.params.id
        );

      if (!product) {
        return res.status(404).json({
          success: false,
          message: "Product not found",
        });
      }

      // Delete local image
      deleteLocalImage(
        product.image
      );

      await Product.findByIdAndDelete(
        req.params.id
      );

      return res.json({
        success: true,
        message:
          "Product deleted successfully",
      });
    } catch (error) {
      console.error(
        "Delete Product Error:",
        error
      );

      return res.status(500).json({
        success: false,
        message: "Delete failed",
      });
    }
  }
);

// ==================================================
// MULTER / UPLOAD ERROR HANDLER
// ==================================================

router.use(
  (error, req, res, next) => {
    if (
      error instanceof multer.MulterError
    ) {
      if (
        error.code ===
        "LIMIT_FILE_SIZE"
      ) {
        return res.status(400).json({
          success: false,
          message:
            "Image size must be less than 5MB.",
        });
      }

      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    next();
  }
);

module.exports = router;