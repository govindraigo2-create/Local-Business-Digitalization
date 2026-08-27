import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_URL = "http://localhost:5000";

function Dashboard() {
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

  const [products, setProducts] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  // ==================================================
  // SELLER ID
  // ==================================================

  const sellerId =
    seller?.id ||
    seller?._id;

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
      setError(
        "Seller ID not found. Please login again."
      );

      setLoading(false);

      return;
    }

    try {
      setLoading(true);
      setError("");

      const res =
        await axios.get(
          `${API_URL}/api/products/seller/${sellerId}`
        );

      if (
        res.data?.success
      ) {
        setProducts(
          res.data.products || []
        );
      } else {
        setProducts([]);
        setError(
          res.data?.message ||
            "Products load nahi hue."
        );
      }
    } catch (error) {
      console.error(
        "Seller Products Error:",
        error
      );

      setError(
        error.response?.data
          ?.message ||
          "Products load nahi hue."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // LOAD ON PAGE / REFRESH
  // ==================================================

  useEffect(() => {
    loadProducts();
  }, [sellerId]);

  // ==================================================
  // STATS
  // ==================================================

  const totalValue =
    products.reduce(
      (sum, item) =>
        sum +
        Number(
          item.price || 0
        ),
      0
    );

  const totalCategory =
    new Set(
      products
        .map(
          (p) => p.category
        )
        .filter(Boolean)
    ).size;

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

      {/* HERO */}

      <div className="bg-gradient-to-r from-green-600 to-emerald-700 text-white">

        <div className="max-w-7xl mx-auto px-6 py-10">

          <div className="flex flex-col md:flex-row items-center justify-between gap-6">

            <div className="flex items-center gap-5">

              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center shadow-lg">

                <span className="text-3xl font-bold text-green-600">
                  {seller?.fullName
                    ?.charAt(0)
                    ?.toUpperCase() ||
                    "S"}
                </span>

              </div>

              <div>

                <p className="uppercase text-green-100 text-sm font-semibold">
                  Seller Account
                </p>

                <h1 className="text-3xl md:text-4xl font-bold">
                  Welcome{" "}
                  {seller?.fullName ||
                    "Seller"}
                </h1>

                <p className="text-green-100 mt-1">
                  Manage your products and grow your business.
                </p>

              </div>

            </div>

            <Link
              to="/seller/add-product"
              className="bg-white text-green-700 px-6 py-3 rounded-xl font-bold shadow hover:bg-gray-100 transition"
            >
              + Add Product
            </Link>

          </div>

        </div>

      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">

        {/* ERROR */}

        {error && (
          <div className="mb-6 bg-red-50 border border-red-200 text-red-700 rounded-2xl p-5">
            {error}
          </div>
        )}

        {/* STATS */}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">

          <div className="bg-white rounded-3xl shadow-lg p-6 text-center">

            <div className="text-4xl mb-2">
              📦
            </div>

            <h2 className="text-3xl font-bold text-gray-900">
              {products.length}
            </h2>

            <p className="text-gray-500 mt-1">
              Total Products
            </p>

          </div>

          <div className="bg-white rounded-3xl shadow-lg p-6 text-center">

            <div className="text-4xl mb-2">
              🏷️
            </div>

            <h2 className="text-3xl font-bold text-gray-900">
              {totalCategory}
            </h2>

            <p className="text-gray-500 mt-1">
              Categories
            </p>

          </div>

          <div className="bg-white rounded-3xl shadow-lg p-6 text-center">

            <div className="text-4xl mb-2">
              💰
            </div>

            <h2 className="text-3xl font-bold text-green-600">
              ₹{totalValue}
            </h2>

            <p className="text-gray-500 mt-1">
              Total Product Value
            </p>

          </div>

        </div>

        {/* PRODUCT HEADER */}

        <div className="flex items-center justify-between mb-6">

          <div>

            <h2 className="text-3xl font-bold text-gray-900">
              My Products
            </h2>

            <p className="text-gray-500 mt-1">
              All products added by you.
            </p>

          </div>

          <Link
            to="/seller/my-products"
            className="hidden md:block text-green-600 font-semibold hover:underline"
          >
            View All →
          </Link>

        </div>

        {/* EMPTY */}

        {products.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-lg p-14 text-center">

            <div className="text-6xl mb-5">
              📦
            </div>

            <h3 className="text-2xl font-bold text-gray-900">
              No Products Yet
            </h3>

            <p className="text-gray-500 mt-3">
              MongoDB me is seller ke products nahi mile.
            </p>

            <Link
              to="/seller/add-product"
              className="inline-block mt-6 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-bold"
            >
              Add Product
            </Link>

          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">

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
                    className="bg-white rounded-3xl shadow-lg overflow-hidden hover:shadow-2xl hover:-translate-y-1 transition duration-300"
                  >

                    {/* IMAGE */}

                    <div className="relative w-full h-56 bg-gray-100">

                      {imageUrl ? (
                        <img
                          src={imageUrl}
                          alt={
                            product.name
                          }
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            console.error(
                              "Seller image failed:",
                              imageUrl
                            );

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

                      <span className="absolute top-4 left-4 bg-green-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                        {
                          product.category
                        }
                      </span>

                    </div>

                    {/* DETAILS */}

                    <div className="p-5">

                      <h3 className="text-xl font-bold text-gray-900">
                        {
                          product.name
                        }
                      </h3>

                      <p className="text-gray-500 text-sm mt-2 line-clamp-2">
                        {
                          product.description
                        }
                      </p>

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

                      <Link
                        to="/seller/my-products"
                        className="block mt-6 text-center bg-green-600 hover:bg-green-700 text-white py-3 rounded-xl font-semibold transition"
                      >
                        Manage Product
                      </Link>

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

export default Dashboard;