import { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000";

function MyProducts() {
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

  const sellerId =
    seller?.id ||
    seller?._id;

  const [products, setProducts] =
    useState([]);

  const [editingId, setEditingId] =
    useState(null);

  const [editData, setEditData] =
    useState({
      name: "",
      image: null,
      imageUrl: "",
      oldImage: "",
      description: "",
      price: "",
      category: "",
    });

  const [loading, setLoading] =
    useState(true);

  const [saving, setSaving] =
    useState(false);

  const [message, setMessage] =
    useState("");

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
  // LOAD PRODUCTS
  // ==================================================

  const loadProducts = async () => {
    if (!sellerId) {
      setMessage(
        "❌ Seller ID not found. Please login again."
      );

      setLoading(false);

      return;
    }

    try {
      setLoading(true);

      const res =
        await axios.get(
          `${API_URL}/api/products/seller/${sellerId}`
        );

      setProducts(
        res.data?.products || []
      );

      setMessage("");
    } catch (error) {
      console.error(
        "My Products Error:",
        error
      );

      setMessage(
        error.response?.data
          ?.message ||
          "Products load nahi hue."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // LOAD AFTER REFRESH
  // ==================================================

  useEffect(() => {
    loadProducts();
  }, [sellerId]);

  // ==================================================
  // DELETE
  // ==================================================

  const deleteProduct = async (
    id
  ) => {
    if (
      !window.confirm(
        "Delete this product?"
      )
    ) {
      return;
    }

    try {
      const response =
        await axios.delete(
          `${API_URL}/api/products/${id}`
        );

      if (
        response.data?.success
      ) {
        await loadProducts();

        setMessage(
          "✅ Product deleted successfully."
        );
      }
    } catch (error) {
      console.error(
        "Delete Error:",
        error
      );

      setMessage(
        error.response?.data
          ?.message ||
          "❌ Product delete nahi hua."
      );
    }
  };

  // ==================================================
  // START EDIT
  // ==================================================

  const startEdit = (
    product
  ) => {
    setEditingId(
      product._id
    );

    setEditData({
      name:
        product.name || "",

      image: null,

      imageUrl:
        product.image?.startsWith(
          "http://"
        ) ||
        product.image?.startsWith(
          "https://"
        )
          ? product.image
          : "",

      oldImage:
        product.image || "",

      description:
        product.description || "",

      price:
        product.price || "",

      category:
        product.category || "",
    });

    setMessage("");
  };

  // ==================================================
  // EDIT CHANGE
  // ==================================================

  const handleEditChange = (
    e
  ) => {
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

      if (!file) {
        return;
      }

      if (
        !file.type.startsWith(
          "image/"
        )
      ) {
        setMessage(
          "❌ Please select a valid image."
        );

        return;
      }

      if (
        file.size >
        5 * 1024 * 1024
      ) {
        setMessage(
          "❌ Image size must be less than 5MB."
        );

        return;
      }

      setEditData(
        (previous) => ({
          ...previous,
          image: file,
          imageUrl: "",
        })
      );

      return;
    }

    setEditData(
      (previous) => ({
        ...previous,
        [name]: value,
      })
    );
  };

  // ==================================================
  // SAVE EDIT
  // ==================================================

  const saveEdit = async () => {
    if (!editingId) {
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      const data =
        new FormData();

      data.append(
        "name",
        editData.name.trim()
      );

      data.append(
        "description",
        editData.description.trim()
      );

      data.append(
        "price",
        editData.price
      );

      data.append(
        "category",
        editData.category.trim()
      );

      // New file
      if (editData.image) {
        data.append(
          "image",
          editData.image
        );
      }

      // Image URL
      else if (
        editData.imageUrl.trim()
      ) {
        data.append(
          "imageUrl",
          editData.imageUrl.trim()
        );
      }

      const response =
        await axios.put(
          `${API_URL}/api/products/${editingId}`,
          data
        );

      if (
        response.data?.success
      ) {
        setEditingId(null);

        setEditData({
          name: "",
          image: null,
          imageUrl: "",
          oldImage: "",
          description: "",
          price: "",
          category: "",
        });

        await loadProducts();

        setMessage(
          "✅ Product updated successfully."
        );
      } else {
        setMessage(
          response.data?.message ||
            "❌ Product update nahi hua."
        );
      }
    } catch (error) {
      console.error(
        "Save Edit Error:",
        error
      );

      setMessage(
        error.response?.data
          ?.message ||
          "❌ Product update nahi hua."
      );
    } finally {
      setSaving(false);
    }
  };

  // ==================================================
  // LOADING
  // ==================================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">

        <div className="text-center">

          <div className="w-10 h-10 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto" />

          <p className="mt-4 text-gray-600">
            Products loading...
          </p>

        </div>

      </div>
    );
  }

  // ==================================================
  // PAGE
  // ==================================================

  return (
    <div className="min-h-screen bg-slate-100">

      {/* HEADER */}

      <div className="bg-gradient-to-r from-green-600 to-emerald-700 text-white">

        <div className="max-w-7xl mx-auto px-6 py-10">

          <p className="uppercase text-green-100 text-sm font-semibold">
            Seller Account
          </p>

          <h1 className="text-4xl font-bold mt-2">
            My Products
          </h1>

          <p className="text-green-100 mt-2">
            Edit or delete your products anytime.
          </p>

        </div>

      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* MESSAGE */}

        {message && (
          <div
            className={`mb-6 rounded-2xl p-4 font-semibold ${
              message.startsWith("✅")
                ? "bg-green-100 text-green-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {message}
          </div>
        )}

        {/* TOTAL */}

        <div className="bg-white rounded-3xl shadow-lg p-6 mb-8 flex items-center justify-between">

          <div>

            <p className="text-gray-500 text-sm">
              Total Products
            </p>

            <h2 className="text-3xl font-bold text-gray-900">
              {products.length}
            </h2>

          </div>

          <div className="text-5xl">
            📦
          </div>

        </div>

        {/* EMPTY */}

        {products.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-lg p-12 text-center">

            <div className="text-6xl mb-4">
              📦
            </div>

            <h2 className="text-2xl font-bold text-gray-900">
              No Products Found
            </h2>

            <p className="text-gray-500 mt-2">
              MongoDB me is seller ke products nahi mile.
            </p>

          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">

            {products.map(
              (product) => {

                const imageUrl =
                  getImageUrl(
                    product.image
                  );

                return (
                  <div
                    key={
                      product._id
                    }
                    className="bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl transition"
                  >

                    {/* IMAGE */}

                    <div className="w-full h-56 bg-gray-100">

                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={
                            product.name
                          }
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.currentTarget.style.display =
                              "none";

                            e.currentTarget.parentElement.innerHTML =
                              '<div class="w-full h-full flex items-center justify-center text-gray-400">No Image</div>';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-gray-400">
                          No Image
                        </div>
                      )}

                    </div>

                    <div className="p-5">

                      {editingId ===
                      product._id ? (
                        <>
                          {/* NAME */}

                          <input
                            className="w-full border rounded-xl p-3 mb-3"
                            value={
                              editData.name
                            }
                            onChange={
                              handleEditChange
                            }
                            name="name"
                            placeholder="Product Name"
                          />

                          {/* CURRENT IMAGE */}

                          <div className="mb-3">

                            <p className="text-sm font-semibold text-gray-600 mb-2">
                              Current Image
                            </p>

                            {getImageUrl(
                              editData.oldImage
                            ) ? (
                              <img
                                src={getImageUrl(
                                  editData.oldImage
                                )}
                                alt="Current"
                                className="w-full h-40 object-cover rounded-xl"
                              />
                            ) : (
                              <div className="h-40 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
                                No Image
                              </div>
                            )}

                          </div>

                          {/* NEW FILE */}

                          <label className="block text-sm font-semibold mb-2">
                            Change Image
                          </label>

                          <input
                            type="file"
                            name="image"
                            accept="image/jpeg,image/jpg,image/png,image/webp,image/gif"
                            onChange={
                              handleEditChange
                            }
                            className="w-full border rounded-xl p-3 mb-3"
                          />

                          {/* IMAGE URL */}

                          <input
                            className="w-full border rounded-xl p-3 mb-3"
                            value={
                              editData.imageUrl
                            }
                            onChange={
                              handleEditChange
                            }
                            name="imageUrl"
                            placeholder="Or Image URL"
                          />

                          {/* DESCRIPTION */}

                          <textarea
                            className="w-full border rounded-xl p-3 mb-3"
                            rows={3}
                            value={
                              editData.description
                            }
                            onChange={
                              handleEditChange
                            }
                            name="description"
                            placeholder="Description"
                          />

                          {/* PRICE */}

                          <input
                            type="number"
                            className="w-full border rounded-xl p-3 mb-3"
                            value={
                              editData.price
                            }
                            onChange={
                              handleEditChange
                            }
                            name="price"
                            placeholder="Price"
                          />

                          {/* CATEGORY */}

                          <input
                            className="w-full border rounded-xl p-3 mb-4"
                            value={
                              editData.category
                            }
                            onChange={
                              handleEditChange
                            }
                            name="category"
                            placeholder="Category"
                          />

                          {/* BUTTONS */}

                          <div className="flex gap-3">

                            <button
                              onClick={
                                saveEdit
                              }
                              disabled={
                                saving
                              }
                              className="flex-1 bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white py-3 rounded-xl font-bold"
                            >
                              {saving
                                ? "Saving..."
                                : "Save"}
                            </button>

                            <button
                              onClick={() => {
                                setEditingId(
                                  null
                                );

                                setEditData({
                                  name: "",
                                  image:
                                    null,
                                  imageUrl:
                                    "",
                                  oldImage:
                                    "",
                                  description:
                                    "",
                                  price:
                                    "",
                                  category:
                                    "",
                                });
                              }}
                              disabled={
                                saving
                              }
                              className="flex-1 bg-gray-300 hover:bg-gray-400 text-gray-800 py-3 rounded-xl font-bold"
                            >
                              Cancel
                            </button>

                          </div>
                        </>
                      ) : (
                        <>
                          {/* CATEGORY */}

                          <span className="inline-block bg-green-100 text-green-700 px-3 py-1 rounded-full text-xs font-semibold mb-3">
                            {
                              product.category
                            }
                          </span>

                          {/* NAME */}

                          <h3 className="text-xl font-bold text-gray-900">
                            {
                              product.name
                            }
                          </h3>

                          {/* DESCRIPTION */}

                          <p className="text-gray-500 mt-2 line-clamp-2">
                            {
                              product.description
                            }
                          </p>

                          {/* PRICE */}

                          <div className="flex items-center justify-between mt-5">

                            <span className="text-2xl font-bold text-green-600">
                              ₹
                              {
                                product.price
                              }
                            </span>

                            <span className="text-xs bg-gray-100 px-3 py-1 rounded-full text-gray-600">
                              {
                                product.location ||
                                seller?.location ||
                                "Location"
                              }
                            </span>

                          </div>

                          {/* BUTTONS */}

                          <div className="flex gap-3 mt-6">

                            <button
                              onClick={() =>
                                startEdit(
                                  product
                                )
                              }
                              className="flex-1 bg-yellow-400 hover:bg-yellow-500 text-black py-3 rounded-xl font-bold"
                            >
                              Edit
                            </button>

                            <button
                              onClick={() =>
                                deleteProduct(
                                  product._id
                                )
                              }
                              className="flex-1 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold"
                            >
                              Delete
                            </button>

                          </div>
                        </>
                      )}

                    </div>

                  </div>
                );
              }
            )}

          </div>
        )}

      </div>

    </div>
  );
}

export default MyProducts;