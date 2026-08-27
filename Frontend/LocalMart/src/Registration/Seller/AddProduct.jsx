import { useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000";

function AddProduct() {
  const getSeller = () => {
    try {
      const sellerProfile =
        localStorage.getItem(
          "sellerProfile"
        );

      const user =
        localStorage.getItem("user");

      return (
        (sellerProfile &&
          JSON.parse(sellerProfile)) ||
        (user && JSON.parse(user)) ||
        null
      );
    } catch (error) {
      console.error(
        "Seller profile error:",
        error
      );

      return null;
    }
  };

  const seller = getSeller();

  const [formData, setFormData] =
    useState({
      name: "",
      image: null,
      imageUrl: "",
      description: "",
      price: "",
      category: "",
    });

  const [preview, setPreview] =
    useState("");

  const [message, setMessage] =
    useState("");

  const [loading, setLoading] =
    useState(false);

  // ==================================================
  // IMAGE URL
  // ==================================================

  const getImageUrl = (image) => {
    if (!image) {
      return "";
    }

    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    if (image.startsWith("/")) {
      return `${API_URL}${image}`;
    }

    return `${API_URL}/${image}`;
  };

  // ==================================================
  // CHANGE
  // ==================================================

  const handleChange = (e) => {
    const {
      name,
      value,
      files,
    } = e.target;

    if (name === "image") {
      const file =
        files && files[0]
          ? files[0]
          : null;

      setFormData(
        (previous) => ({
          ...previous,
          image: file,
        })
      );

      if (file) {
        // File type validation
        if (
          !file.type.startsWith(
            "image/"
          )
        ) {
          setMessage(
            "❌ Please select a valid image file."
          );

          e.target.value = "";
          return;
        }

        // File size validation
        if (
          file.size >
          5 * 1024 * 1024
        ) {
          setMessage(
            "❌ Image size must be less than 5MB."
          );

          e.target.value = "";
          return;
        }

        const previewUrl =
          URL.createObjectURL(file);

        setPreview(previewUrl);

        // URL remove because file selected
        setFormData(
          (previous) => ({
            ...previous,
            image: file,
            imageUrl: "",
          })
        );

        setMessage("");
      }
    } else if (
      name === "imageUrl"
    ) {
      setFormData(
        (previous) => ({
          ...previous,
          imageUrl: value,
          image: null,
        })
      );

      if (value.trim()) {
        setPreview(
          getImageUrl(value.trim())
        );
      } else {
        setPreview("");
      }
    } else {
      setFormData(
        (previous) => ({
          ...previous,
          [name]: value,
        })
      );
    }
  };

  // ==================================================
  // SUBMIT
  // ==================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");

    if (!seller) {
      setMessage(
        "❌ Seller profile nahi mila. Please login again."
      );

      return;
    }

    const sellerId =
      seller.id ||
      seller._id;

    if (!sellerId) {
      setMessage(
        "❌ Seller ID nahi mila. Please login again."
      );

      return;
    }

    if (
      !formData.image &&
      !formData.imageUrl.trim()
    ) {
      setMessage(
        "❌ Product image select karo ya image URL do."
      );

      return;
    }

    try {
      setLoading(true);

      const data =
        new FormData();

      data.append(
        "sellerId",
        sellerId
      );

      data.append(
        "name",
        formData.name.trim()
      );

      data.append(
        "description",
        formData.description.trim()
      );

      data.append(
        "price",
        formData.price
      );

      data.append(
        "category",
        formData.category.trim()
      );

      // File selected
      if (formData.image) {
        data.append(
          "image",
          formData.image
        );
      }

      // URL entered
      if (
        formData.imageUrl.trim()
      ) {
        data.append(
          "imageUrl",
          formData.imageUrl.trim()
        );
      }

      const response =
        await axios.post(
          `${API_URL}/api/products/add`,
          data
        );

      if (
        response.data?.success
      ) {
        setMessage(
          "✅ Your product added successfully."
        );

        setFormData({
          name: "",
          image: null,
          imageUrl: "",
          description: "",
          price: "",
          category: "",
        });

        setPreview("");

        // File input reset
        const fileInput =
          document.getElementById(
            "product-image"
          );

        if (fileInput) {
          fileInput.value = "";
        }
      } else {
        setMessage(
          response.data?.message ||
            "❌ Product add nahi hua."
        );
      }
    } catch (error) {
      console.error(
        "Add Product Error:",
        error
      );

      setMessage(
        error.response?.data
          ?.message ||
          "❌ Product add nahi hua."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // PAGE
  // ==================================================

  return (
    <div className="min-h-screen bg-slate-100">

      {/* HEADER */}

      <div className="bg-gradient-to-r from-green-600 to-emerald-700 text-white">

        <div className="max-w-5xl mx-auto px-6 py-10">

          <p className="uppercase text-green-100 text-sm font-semibold">
            Seller Account
          </p>

          <h1 className="text-4xl font-bold mt-2">
            Add Product
          </h1>

          <p className="text-green-100 mt-2">
            Add your product with an image.
          </p>

        </div>

      </div>

      {/* CONTENT */}

      <div className="max-w-5xl mx-auto px-6 py-8">

        {/* MESSAGE */}

        {message && (
          <div
            className={`mb-6 rounded-xl p-4 text-center font-semibold ${
              message.startsWith("✅")
                ? "bg-green-100 text-green-700 border border-green-200"
                : "bg-red-100 text-red-700 border border-red-200"
            }`}
          >
            {message}
          </div>
        )}

        <div className="bg-white rounded-3xl shadow-xl p-8">

          <form
            onSubmit={handleSubmit}
            className="space-y-6"
          >

            {/* NAME */}

            <div>

              <label className="block font-semibold mb-2">
                Product Name
              </label>

              <input
                type="text"
                name="name"
                value={formData.name}
                onChange={
                  handleChange
                }
                className="w-full border rounded-xl p-3"
                placeholder="Enter product name"
                required
              />

            </div>

            {/* IMAGE FILE */}

            <div>

              <label className="block font-semibold mb-2">
                Product Image
              </label>

              <input
                id="product-image"
                type="file"
                name="image"
                accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                onChange={
                  handleChange
                }
                className="w-full border rounded-xl p-3 bg-white"
              />

              <p className="text-sm text-gray-500 mt-2">
                JPG, PNG, WEBP or GIF — maximum 5MB
              </p>

            </div>

            {/* IMAGE URL */}

            <div>

              <label className="block font-semibold mb-2">
                Or Image URL
              </label>

              <input
                type="url"
                name="imageUrl"
                value={
                  formData.imageUrl
                }
                onChange={
                  handleChange
                }
                className="w-full border rounded-xl p-3"
                placeholder="https://example.com/product.jpg"
              />

              <p className="text-sm text-gray-500 mt-2">
                File select karoge to URL automatically ignore ho jayega.
              </p>

            </div>

            {/* PREVIEW */}

            {preview && (
              <div className="border rounded-2xl overflow-hidden bg-gray-50">

                <div className="p-3 font-semibold text-gray-700">
                  Image Preview
                </div>

                <img
                  src={preview}
                  alt="Product Preview"
                  className="w-full h-64 object-cover"
                  onError={() =>
                    setMessage(
                      "❌ Image preview load nahi ho rahi."
                    )
                  }
                />

              </div>
            )}

            {/* DESCRIPTION */}

            <div>

              <label className="block font-semibold mb-2">
                Description
              </label>

              <textarea
                rows="4"
                name="description"
                value={
                  formData.description
                }
                onChange={
                  handleChange
                }
                className="w-full border rounded-xl p-3"
                placeholder="Product description"
                required
              />

            </div>

            {/* PRICE + CATEGORY */}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              <div>

                <label className="block font-semibold mb-2">
                  Price
                </label>

                <input
                  type="number"
                  name="price"
                  value={
                    formData.price
                  }
                  onChange={
                    handleChange
                  }
                  className="w-full border rounded-xl p-3"
                  placeholder="Enter price"
                  min="0"
                  required
                />

              </div>

              <div>

                <label className="block font-semibold mb-2">
                  Category
                </label>

                <input
                  type="text"
                  name="category"
                  value={
                    formData.category
                  }
                  onChange={
                    handleChange
                  }
                  className="w-full border rounded-xl p-3"
                  placeholder="Example: Vegetables"
                  required
                />

              </div>

            </div>

            {/* BUTTON */}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white py-3 rounded-xl font-bold transition"
            >
              {loading
                ? "Adding Product..."
                : "Add Product"}
            </button>

          </form>

        </div>

      </div>

    </div>
  );
}

export default AddProduct;