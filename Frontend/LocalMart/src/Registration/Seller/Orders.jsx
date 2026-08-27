import React, {
  useEffect,
  useState,
} from "react";
import axios from "axios";

const Orders = () => {
  const seller =
    JSON.parse(
      localStorage.getItem(
        "sellerProfile"
      )
    ) ||
    JSON.parse(
      localStorage.getItem("user")
    );

  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [updatingId, setUpdatingId] =
    useState(null);

  // ==========================================
  // IMAGE URL
  // ==========================================

  const getImageUrl = (image) => {
    if (!image) {
      return "";
    }

    // External URL
    if (
      image.startsWith("http://") ||
      image.startsWith("https://")
    ) {
      return image;
    }

    // Local image
    const cleanImage =
      image.replace(/^\/+/, "");

    return `http://localhost:5000/${cleanImage}`;
  };

  // ==========================================
  // LOAD ORDERS
  // ==========================================

  useEffect(() => {
    if (seller) {
      loadOrders();
    } else {
      setLoading(false);
    }
  }, []);

  const loadOrders = async () => {
    try {
      setLoading(true);

      const sellerId =
        seller?.id ||
        seller?._id;

      if (!sellerId) {
        alert(
          "Seller ID not found. Please login again."
        );
        return;
      }

      const res =
        await axios.get(
          `http://localhost:5000/api/orders/seller/${sellerId}`
        );

      setOrders(
        res.data.orders || []
      );
    } catch (error) {
      console.error(
        "Orders Load Error:",
        error
      );

      alert(
        error.response?.data
          ?.message ||
          "Orders load nahi hue."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // UPDATE STATUS
  // ==========================================

  const updateStatus = async (
    id,
    status
  ) => {
    try {
      setUpdatingId(id);

      const sellerId =
        seller?.id ||
        seller?._id;

      await axios.put(
        `http://localhost:5000/api/orders/${id}`,
        {
          status,
          sellerId,
        }
      );

      await loadOrders();
    } catch (error) {
      console.error(
        "Status Update Error:",
        error
      );

      alert(
        error.response?.data
          ?.message ||
          "Status update nahi hua."
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // ==========================================
  // STATUS COLOR
  // ==========================================

  const statusColor = (
    status
  ) => {
    if (status === "Accepted") {
      return "bg-green-100 text-green-700";
    }

    if (status === "Rejected") {
      return "bg-red-100 text-red-700";
    }

    if (status === "Delivered") {
      return "bg-blue-100 text-blue-700";
    }

    if (status === "Cancelled") {
      return "bg-gray-200 text-gray-700";
    }

    return "bg-yellow-100 text-yellow-700";
  };

  // ==========================================
  // GPS
  // ==========================================

  const hasGPS = (order) => {
    return (
      order.delivery?.latitude !==
        null &&
      order.delivery?.latitude !==
        undefined &&
      order.delivery?.longitude !==
        null &&
      order.delivery?.longitude !==
        undefined
    );
  };

  // ==========================================
  // LOCATION
  // ==========================================

  const openLocation = (
    order
  ) => {
    if (hasGPS(order)) {
      const latitude =
        order.delivery.latitude;

      const longitude =
        order.delivery.longitude;

      const mapUrl =
        `https://www.google.com/maps?q=${latitude},${longitude}`;

      window.open(
        mapUrl,
        "_blank",
        "noopener,noreferrer"
      );

      return;
    }

    const location =
      order.delivery?.location ||
      order.buyer?.location;

    if (location) {
      const mapUrl =
        `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
          location
        )}`;

      window.open(
        mapUrl,
        "_blank",
        "noopener,noreferrer"
      );

      return;
    }

    alert(
      "Buyer location available nahi hai."
    );
  };

  // ==========================================
  // CALL BUYER
  // ==========================================

  const callBuyer = (order) => {
    const phone =
      order.delivery?.phone ||
      order.buyer?.phone;

    if (!phone) {
      alert(
        "Buyer phone number available nahi hai."
      );
      return;
    }

    window.location.href =
      `tel:${phone}`;
  };

  // ==========================================
  // LOADING
  // ==========================================

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-green-200 border-t-green-600 rounded-full animate-spin mx-auto" />

          <p className="mt-4 text-gray-600">
            Orders loading...
          </p>
        </div>
      </div>
    );
  }

  // ==========================================
  // PAGE
  // ==========================================

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-8">
      <div className="max-w-6xl mx-auto">

        <div className="mb-8">
          <p className="text-green-600 font-semibold uppercase text-sm">
            Seller Account
          </p>

          <h1 className="text-3xl font-bold text-gray-900 mt-1">
            Orders
          </h1>

          <p className="text-gray-500 mt-2">
            Aapke products ke buyer orders yahan dikhenge.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-white rounded-3xl shadow-lg p-12 text-center">
            <div className="text-5xl mb-4">
              📦
            </div>

            <h2 className="text-2xl font-bold text-gray-800">
              No Orders Yet
            </h2>

            <p className="text-gray-500 mt-2">
              Jab buyer aapka product order karega,
              order yahan dikhega.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

            {orders.map((order) => {
              const buyerName =
                order.delivery?.fullName ||
                order.buyer?.fullName ||
                "Buyer";

              const buyerPhone =
                order.delivery?.phone ||
                order.buyer?.phone ||
                "";

              const buyerLocation =
                order.delivery?.location ||
                order.buyer?.location ||
                "";

              const productImage =
                order.product?.image
                  ? getImageUrl(
                      order.product.image
                    )
                  : "";

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-3xl shadow-lg overflow-hidden"
                >

                  {/* IMAGE */}

                  <div className="w-full h-52 bg-gray-100">
                    {productImage ? (
                      <img
                        src={productImage}
                        alt={
                          order.product?.name ||
                          "Product"
                        }
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          console.error(
                            "Orders image failed:",
                            productImage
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
                  </div>

                  <div className="p-5">

                    <p className="text-xs uppercase font-semibold text-gray-400">
                      {order.product?.category ||
                        "Product"}
                    </p>

                    <h3 className="text-xl font-bold text-gray-900 mt-1">
                      {order.product?.name ||
                        "Product unavailable"}
                    </h3>

                    <p className="text-green-600 font-bold mt-2">
                      ₹
                      {order.product?.price ||
                        0}
                    </p>

                    <div className="mt-4 space-y-2 text-sm text-gray-600">
                      <p>
                        <strong>
                          Quantity:
                        </strong>{" "}
                        {order.quantity ||
                          1}
                      </p>

                      <p>
                        <strong>
                          Total:
                        </strong>{" "}
                        ₹
                        {Number(
                          order.product?.price ||
                            0
                        ) *
                          Number(
                            order.quantity ||
                              1
                          )}
                      </p>

                      <p>
                        <strong>
                          Date:
                        </strong>{" "}
                        {order.createdAt
                          ? new Date(
                              order.createdAt
                            ).toLocaleDateString()
                          : "-"}
                      </p>
                    </div>

                    {/* BUYER */}

                    <div className="mt-5 p-4 bg-gray-50 rounded-2xl">

                      <p className="text-xs uppercase font-bold text-green-600">
                        Delivery Information
                      </p>

                      <p className="font-bold text-gray-900 mt-3">
                        👤 {buyerName}
                      </p>

                      <p className="text-sm text-gray-600 mt-2">
                        📞{" "}
                        {buyerPhone ||
                          "Phone unavailable"}
                      </p>

                      <p className="text-sm text-gray-600 mt-2">
                        📍{" "}
                        {buyerLocation ||
                          "Location unavailable"}
                      </p>

                      {hasGPS(order) && (
                        <div className="mt-3 p-3 bg-white rounded-xl border border-gray-200">
                          <p className="text-xs font-semibold text-gray-500">
                            GPS Location
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            Latitude:{" "}
                            {
                              order.delivery
                                .latitude
                            }
                          </p>

                          <p className="text-xs text-gray-500 mt-1">
                            Longitude:{" "}
                            {
                              order.delivery
                                .longitude
                            }
                          </p>
                        </div>
                      )}

                      <div className="flex gap-2 mt-4">

                        <button
                          onClick={() =>
                            openLocation(
                              order
                            )
                          }
                          className="flex-1 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-semibold transition cursor-pointer"
                        >
                          📍 Track Location
                        </button>

                        {buyerPhone && (
                          <button
                            onClick={() =>
                              callBuyer(
                                order
                              )
                            }
                            className="px-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-semibold cursor-pointer"
                          >
                            📞
                          </button>
                        )}

                      </div>
                    </div>

                    {/* STATUS */}

                    <div className="mt-5">
                      <span
                        className={`px-4 py-2 rounded-full text-sm font-semibold ${statusColor(
                          order.status
                        )}`}
                      >
                        {order.status ||
                          "Pending"}
                      </span>
                    </div>

                    {/* PENDING */}

                    {order.status ===
                      "Pending" && (
                      <div className="flex gap-2 mt-5">

                        <button
                          onClick={() =>
                            updateStatus(
                              order._id,
                              "Accepted"
                            )
                          }
                          disabled={
                            updatingId ===
                            order._id
                          }
                          className="flex-1 bg-green-600 hover:bg-green-700 text-white py-2.5 rounded-xl font-semibold cursor-pointer disabled:opacity-50"
                        >
                          {updatingId ===
                          order._id
                            ? "..."
                            : "Accept"}
                        </button>

                        <button
                          onClick={() =>
                            updateStatus(
                              order._id,
                              "Rejected"
                            )
                          }
                          disabled={
                            updatingId ===
                            order._id
                          }
                          className="flex-1 bg-red-600 hover:bg-red-700 text-white py-2.5 rounded-xl font-semibold cursor-pointer disabled:opacity-50"
                        >
                          {updatingId ===
                          order._id
                            ? "..."
                            : "Reject"}
                        </button>

                      </div>
                    )}

                    {/* ACCEPTED */}

                    {order.status ===
                      "Accepted" && (
                      <button
                        onClick={() =>
                          updateStatus(
                            order._id,
                            "Delivered"
                          )
                        }
                        disabled={
                          updatingId ===
                          order._id
                        }
                        className="w-full mt-5 bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-xl font-semibold cursor-pointer disabled:opacity-50"
                      >
                        {updatingId ===
                        order._id
                          ? "Updating..."
                          : "Mark as Delivered"}
                      </button>
                    )}

                    <p className="text-xs text-gray-400 mt-4 break-all">
                      Order ID:{" "}
                      {order._id}
                    </p>

                  </div>
                </div>
              );
            })}

          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;