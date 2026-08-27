import React, { useEffect, useState } from "react";
import axios from "axios";

const API_URL = "http://localhost:5000";

const Cart = () => {
  const [cart, setCart] = useState([]);
  const [orderingId, setOrderingId] = useState(null);
  const [orderingAll, setOrderingAll] = useState(false);

  const buyer =
    JSON.parse(localStorage.getItem("buyerProfile")) ||
    JSON.parse(localStorage.getItem("user"));

  // ==================================================
  // LOAD CART
  // ==================================================

  useEffect(() => {
    loadCart();
  }, []);

  const loadCart = () => {
    const savedCart = localStorage.getItem("cart");

    if (!savedCart) {
      setCart([]);
      return;
    }

    try {
      const parsedCart = JSON.parse(savedCart);

      if (Array.isArray(parsedCart)) {
        setCart(parsedCart);
      } else {
        setCart([]);
      }
    } catch (error) {
      console.error("Cart Load Error:", error);
      setCart([]);
    }
  };

  // ==================================================
  // SAVE CART
  // ==================================================

  const saveCart = (newCart) => {
    setCart(newCart);

    if (!newCart || newCart.length === 0) {
      localStorage.removeItem("cart");
      return;
    }

    localStorage.setItem("cart", JSON.stringify(newCart));
  };

  // ==================================================
  // BUYER CHECK
  // ==================================================

  const getBuyerId = () => {
    if (!buyer) {
      alert("Please login first.");
      return null;
    }

    if (buyer.role && buyer.role !== "buyer") {
      alert("Only buyer can place an order.");
      return null;
    }

    const buyerId = buyer.id || buyer._id;

    if (!buyerId) {
      alert("Buyer ID not found. Please login again.");
      return null;
    }

    if (!buyer.fullName) {
      alert("Buyer name is missing. Please update your profile.");
      return null;
    }

    if (!buyer.phone) {
      alert("Buyer phone number is missing.");
      return null;
    }

    if (!buyer.location) {
      alert("Buyer location is missing.");
      return null;
    }

    return buyerId;
  };

  // ==================================================
  // GET GPS LOCATION
  // ==================================================

  const getDeliveryLocation = () => {
    return new Promise((resolve) => {
      const fallback = {
        location: buyer?.location || "",
        latitude: null,
        longitude: null,
      };

      if (!navigator.geolocation) {
        resolve(fallback);
        return;
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          resolve({
            location: buyer?.location || "",
            latitude: position.coords.latitude,
            longitude: position.coords.longitude,
          });
        },
        (error) => {
          console.warn("GPS unavailable:", error);
          resolve(fallback);
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      );
    });
  };

  // ==================================================
  // INCREASE QUANTITY
  // ==================================================

  const increaseQuantity = (productId) => {
    if (orderingAll || orderingId !== null) return;

    const newCart = cart.map((item) => {
      if (String(item._id) !== String(productId)) {
        return item;
      }

      return {
        ...item,
        quantity: Number(item.quantity || 1) + 1,
      };
    });

    saveCart(newCart);
  };

  // ==================================================
  // DECREASE QUANTITY
  // ==================================================

  const decreaseQuantity = (productId) => {
    if (orderingAll || orderingId !== null) return;

    const newCart = cart
      .map((item) => {
        if (String(item._id) !== String(productId)) {
          return item;
        }

        return {
          ...item,
          quantity: Number(item.quantity || 1) - 1,
        };
      })
      .filter((item) => Number(item.quantity) > 0);

    saveCart(newCart);
  };

  // ==================================================
  // REMOVE PRODUCT
  // ==================================================

  const removeItem = (productId) => {
    if (orderingAll || orderingId !== null) return;

    const newCart = cart.filter(
      (item) => String(item._id) !== String(productId)
    );

    saveCart(newCart);
  };

  // ==================================================
  // PLACE SINGLE ORDER
  // ==================================================

  const placeSingleOrder = async (item) => {
    const buyerId = getBuyerId();

    if (!buyerId) return;

    if (!item?._id) {
      alert("Product ID not found.");
      return;
    }

    const quantity = Number(item.quantity || 1);

    if (quantity < 1) {
      alert("Invalid product quantity.");
      return;
    }

    try {
      setOrderingId(item._id);

      const delivery = await getDeliveryLocation();

      const response = await axios.post(
        `${API_URL}/api/orders/create`,
        {
          buyerId,
          productId: item._id,
          quantity,

          deliveryLocation: delivery.location,
          latitude: delivery.latitude,
          longitude: delivery.longitude,
        }
      );

      if (!response.data?.success) {
        alert(
          response.data?.message ||
            "Order place nahi hua."
        );
        return;
      }

      const remainingCart = cart.filter(
        (cartItem) =>
          String(cartItem._id) !== String(item._id)
      );

      saveCart(remainingCart);

      alert(
        `${item.name || "Product"} order successfully placed.`
      );
    } catch (error) {
      console.error("Single Order Error:", error);

      alert(
        error.response?.data?.message ||
          "Order place nahi hua."
      );
    } finally {
      setOrderingId(null);
    }
  };

  // ==================================================
  // PLACE ALL ORDERS
  // ==================================================

  const placeAllOrders = async () => {
    const buyerId = getBuyerId();

    if (!buyerId) return;

    if (cart.length === 0) {
      alert("Cart is empty.");
      return;
    }

    try {
      setOrderingAll(true);

      const delivery = await getDeliveryLocation();

      const successfulProductIds = [];

      for (const item of cart) {
        try {
          if (!item?._id) continue;

          const quantity = Number(item.quantity || 1);

          if (quantity < 1) continue;

          const response = await axios.post(
            `${API_URL}/api/orders/create`,
            {
              buyerId,
              productId: item._id,
              quantity,

              deliveryLocation: delivery.location,
              latitude: delivery.latitude,
              longitude: delivery.longitude,
            }
          );

          if (response.data?.success) {
            successfulProductIds.push(
              String(item._id)
            );
          }
        } catch (error) {
          console.error(
            `Order failed for ${item?.name || "product"}:`,
            error
          );
        }
      }

      const remainingCart = cart.filter(
        (item) =>
          !successfulProductIds.includes(
            String(item._id)
          )
      );

      saveCart(remainingCart);

      if (
        successfulProductIds.length === cart.length
      ) {
        alert(
          "All orders placed successfully.\n\nHar product ka order uske respective seller ko gaya hai."
        );
      } else if (
        successfulProductIds.length > 0
      ) {
        alert(
          `${successfulProductIds.length} product(s) ka order successfully place hua.\nKuch products ka order nahi ho saka.`
        );
      } else {
        alert("Koi bhi order place nahi hua.");
      }
    } catch (error) {
      console.error("All Orders Error:", error);

      alert(
        error.response?.data?.message ||
          "Orders place nahi hue."
      );
    } finally {
      setOrderingAll(false);
    }
  };

  // ==================================================
  // TOTAL
  // ==================================================

  const total = cart.reduce((sum, item) => {
    const price = Number(item.price || 0);
    const quantity = Number(item.quantity || 1);

    return sum + price * quantity;
  }, 0);

  // ==================================================
  // EMPTY CART
  // ==================================================

  if (cart.length === 0) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-200 p-12 text-center max-w-lg w-full">
          <div className="text-5xl mb-5">🛒</div>

          <h1 className="text-2xl font-bold text-gray-800">
            Your cart is empty
          </h1>

          <p className="text-gray-500 mt-2">
            Add some products to your cart.
          </p>
        </div>
      </div>
    );
  }

  // ==================================================
  // PAGE
  // ==================================================

  return (
    <div className="min-h-screen bg-slate-100 px-6 py-10">
      <div className="max-w-6xl mx-auto">

        {/* HEADER */}

        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">
            My Cart
          </h1>

          <p className="text-gray-500 mt-1">
            Review your products before ordering.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* CART ITEMS */}

          <div className="lg:col-span-2 space-y-4">

            {cart.map((item) => (
              <div
                key={item._id}
                className="bg-white rounded-2xl border border-gray-200 p-5"
              >
                <div className="flex gap-5">

                  {/* IMAGE */}

                  <div className="w-28 h-28 bg-gray-100 rounded-xl overflow-hidden flex-shrink-0">
                    {item.image ? (
                      <img
                        src={`${API_URL}${item.image}`}
                        alt={item.name || "Product"}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-gray-400">
                        No Image
                      </div>
                    )}
                  </div>

                  {/* PRODUCT */}

                  <div className="flex-1">

                    <h2 className="text-lg font-bold text-gray-900">
                      {item.name || "Product"}
                    </h2>

                    <p className="text-sm text-gray-500 mt-1">
                      {item.category || "Product"}
                    </p>

                    <p className="text-green-600 font-bold mt-2">
                      ₹{item.price || 0}
                    </p>

                    {/* QUANTITY */}

                    <div className="flex items-center gap-3 mt-4">

                      <button
                        onClick={() =>
                          decreaseQuantity(item._id)
                        }
                        disabled={
                          orderingId !== null ||
                          orderingAll
                        }
                        className="w-9 h-9 rounded-lg bg-gray-100 hover:bg-gray-200 font-bold cursor-pointer disabled:opacity-50"
                      >
                        -
                      </button>

                      <span className="font-semibold">
                        {item.quantity || 1}
                      </span>

                      <button
                        onClick={() =>
                          increaseQuantity(item._id)
                        }
                        disabled={
                          orderingId !== null ||
                          orderingAll
                        }
                        className="w-9 h-9 rounded-lg bg-green-100 text-green-700 hover:bg-green-200 font-bold cursor-pointer disabled:opacity-50"
                      >
                        +
                      </button>

                    </div>
                  </div>
                </div>

                {/* ACTIONS */}

                <div className="flex gap-3 mt-5 pt-4 border-t border-gray-100">

                  <button
                    onClick={() =>
                      placeSingleOrder(item)
                    }
                    disabled={
                      orderingId !== null ||
                      orderingAll
                    }
                    className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    {orderingId === item._id
                      ? "Placing Order..."
                      : "Order Now"}
                  </button>

                  <button
                    onClick={() =>
                      removeItem(item._id)
                    }
                    disabled={
                      orderingId !== null ||
                      orderingAll
                    }
                    className="px-5 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-semibold cursor-pointer disabled:opacity-50"
                  >
                    Remove
                  </button>

                </div>
              </div>
            ))}
          </div>

          {/* ORDER SUMMARY */}

          <div className="bg-white rounded-2xl border border-gray-200 p-6 h-fit">

            <h2 className="text-xl font-bold text-gray-900">
              Order Summary
            </h2>

            <div className="flex justify-between mt-6 text-gray-600">
              <span>Products</span>
              <span>{cart.length}</span>
            </div>

            <div className="border-t border-gray-200 my-5" />

            <div className="flex justify-between">
              <span className="font-bold text-gray-900">
                Total
              </span>

              <span className="text-xl font-bold text-green-600">
                ₹{total}
              </span>
            </div>

            {/* DELIVERY */}

            <div className="mt-5 p-4 bg-gray-50 rounded-xl">

              <p className="text-sm font-bold text-gray-700">
                Delivery Details
              </p>

              <p className="text-sm text-gray-600 mt-2">
                👤 {buyer?.fullName || "Buyer"}
              </p>

              <p className="text-sm text-gray-600 mt-1">
                📞 {buyer?.phone || "Phone not available"}
              </p>

              <p className="text-sm text-gray-600 mt-1">
                📍 {buyer?.location || "Location not available"}
              </p>

              <p className="text-xs text-gray-400 mt-2">
                GPS location order place karte waqt
                automatically capture hogi.
              </p>

            </div>

            {/* PLACE ALL */}

            <button
              onClick={placeAllOrders}
              disabled={
                orderingAll ||
                orderingId !== null
              }
              className="w-full mt-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {orderingAll
                ? "Placing Orders..."
                : "Place All Orders"}
            </button>

          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;