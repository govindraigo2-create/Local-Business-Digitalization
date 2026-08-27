import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";

const BuyerHome = () => {
  const [products, setProducts] = useState([]);
  const [buyer, setBuyer] = useState(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");

  // =========================================
  // BUYER PROFILE
  // =========================================

  useEffect(() => {
    const savedProfile =
      localStorage.getItem("buyerProfile") ||
      localStorage.getItem("user");

    if (!savedProfile) {
      setError("Buyer profile not found.");
      setLoading(false);
      return;
    }

    try {
      const data = JSON.parse(savedProfile);
      setBuyer(data);
    } catch (err) {
      setError("Profile data is invalid.");
      setLoading(false);
    }
  }, []);

  // =========================================
  // FETCH PRODUCTS
  // =========================================

  useEffect(() => {
    if (!buyer?.location) return;

    fetchProducts();
  }, [buyer, search, category]);

  const fetchProducts = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        "http://localhost:5000/api/products",
        {
          params: {
            location: buyer.location,
            search,
            category,
          },
        }
      );

      setProducts(res.data.products || []);
      setError("");
    } catch (err) {
      console.log(err);
      setError("Products fetch nahi ho rahe.");
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // =========================================
  // CATEGORY LIST
  // =========================================

  const categories = useMemo(() => {
    return [
      "All",
      ...new Set(
        products
          .map((item) => item.category)
          .filter(Boolean)
      ),
    ];
  }, [products]);

  // =========================================
  // FILTER
  // =========================================

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const searchMatch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      const categoryMatch =
        category === "All" ||
        product.category === category;

      return searchMatch && categoryMatch;
    });
  }, [products, search, category]);

  // =========================================
  // ADD TO CART
  // =========================================

  const addToCart = (product) => {
    const savedCart = localStorage.getItem("cart");
    const cart = savedCart ? JSON.parse(savedCart) : [];

    const existing = cart.find(
      (item) => item._id === product._id
    );

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        ...product,
        quantity: 1,
      });
    }

    localStorage.setItem(
      "cart",
      JSON.stringify(cart)
    );

    alert("Product added to cart.");
  };

  // =========================================
  // ORDER NOW (MongoDB)
  // =========================================

  const orderNow = async (productId) => {
    try {
      await axios.post(
        "http://localhost:5000/api/orders/create",
        {
          buyerId: buyer.id || buyer._id,
          productId,
          quantity: 1,
        }
      );

      alert("Order placed successfully.");
    } catch (err) {
      console.log(err);
      alert("Order place nahi hua.");
    }
  };

  // =========================================
  // LOADING
  // =========================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto"></div>

          <p className="mt-4 text-gray-600">
            Products loading...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100">

      {/* HEADER */}

      <div className="bg-white border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-6 py-8">

          <p className="text-green-600 font-semibold text-sm uppercase">
            Local Products
          </p>

          <h1 className="text-3xl font-bold text-gray-900 mt-1">
            Products Near You
          </h1>

          <p className="text-gray-500 mt-2">
            Showing products in
            <span className="font-semibold text-gray-800">
              {" "}
              {buyer?.location}
            </span>
          </p>

        </div>
      </div>

      {/* SEARCH */}

      <div className="max-w-7xl mx-auto px-6 py-6">

        <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-5">

          <div className="flex flex-col md:flex-row gap-4">

            <input
              type="text"
              placeholder="Search products..."
              value={search}
              onChange={(e) =>
                setSearch(e.target.value)
              }
              className="flex-1 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none"
            />

            <select
              value={category}
              onChange={(e) =>
                setCategory(e.target.value)
              }
              className="md:w-64 px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl outline-none"
            >

              {categories.map((item) => (
                <option key={item}>{item}</option>
              ))}

            </select>

          </div>

        </div>

      </div>

      {/* ERROR */}

      {error && (
        <div className="max-w-7xl mx-auto px-6 pb-6">
          <div className="bg-red-50 border border-red-200 rounded-2xl p-5 text-center">
            {error}
          </div>
        </div>
      )}

      {/* PRODUCTS */}

      {!error && (
        <div className="max-w-7xl mx-auto px-6 pb-12">

          <div className="flex justify-between mb-5">

            <h2 className="text-2xl font-bold">
              Products
            </h2>

            <span className="text-sm text-gray-500">
              {filteredProducts.length} Products
            </span>

          </div>

          {filteredProducts.length === 0 ? (
            <div className="bg-white rounded-3xl p-10 text-center">
              <h3 className="text-xl font-bold">
                No Products Found
              </h3>

              <p className="text-gray-500 mt-2">
                No products available in your location.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

              {filteredProducts.map((product) => (
                <div
                  key={product._id}
                  className="bg-white rounded-2xl overflow-hidden border border-gray-200 shadow-sm hover:shadow-lg transition"
                >

                  {/* PRODUCT IMAGE */}

                  <div className="h-48 bg-gray-100 flex items-center justify-center overflow-hidden">

                    {product.image ? (
                      <img
                        src={`http://localhost:5000${product.image}`}
                        alt={product.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-gray-400">
                        No Image
                      </span>
                    )}

                  </div>

                  <div className="p-5">

                    <p className="text-xs text-green-600 font-semibold uppercase">
                      {product.category}
                    </p>

                    <h3 className="text-lg font-bold mt-1">
                      {product.name}
                    </h3>

                    <p className="text-sm text-gray-500 mt-2">
                      {product.description}
                    </p>

                    <div className="mt-3 text-xl font-bold">
                      ₹{product.price}
                    </div>

                    <div className="flex gap-2 mt-4">

                      <button
                        onClick={() =>
                          addToCart(product)
                        }
                        className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2 rounded-lg font-semibold"
                      >
                        Add Cart
                      </button>

                      <button
                        onClick={() =>
                          orderNow(product._id)
                        }
                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2 rounded-lg font-semibold"
                      >
                        Order
                      </button>

                    </div>

                  </div>

                </div>
              ))}

            </div>
          )}

        </div>
      )}

    </div>
  );
};

export default BuyerHome;