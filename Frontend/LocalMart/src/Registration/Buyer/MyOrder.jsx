import React, {
  useEffect,
  useState,
} from "react";
import axios from "axios";

const MyOrder = () => {
  const [orders, setOrders] =
    useState([]);

  const [loading, setLoading] =
    useState(true);

  const [error, setError] =
    useState("");

  const [cancellingId, setCancellingId] =
    useState(null);

  const buyer =
    JSON.parse(
      localStorage.getItem(
        "buyerProfile"
      )
    ) ||
    JSON.parse(
      localStorage.getItem("user")
    );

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

    // Local upload
    const cleanImage =
      image.replace(/^\/+/, "");

    return `http://localhost:5000/${cleanImage}`;
  };

  // ==========================================
  // FETCH ORDERS
  // ==========================================

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    if (!buyer) {
      setError(
        "Please login first."
      );

      setLoading(false);

      return;
    }

    try {
      setLoading(true);

      const buyerId =
        buyer.id || buyer._id;

      if (!buyerId) {
        setError(
          "Buyer ID not found. Please login again."
        );

        setLoading(false);

        return;
      }

      const response =
        await axios.get(
          `http://localhost:5000/api/orders/buyer/${buyerId}`
        );

      setOrders(
        response.data.orders || []
      );

      setError("");
    } catch (error) {
      console.error(
        "Orders Fetch Error:",
        error
      );

      setError(
        error.response?.data
          ?.message ||
          "Orders fetch nahi ho rahe."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==========================================
  // CANCEL ORDER
  // ==========================================

  const cancelOrder = async (
    orderId
  ) => {
    if (!buyer) {
      alert(
        "Please login first."
      );

      return;
    }

    const confirmCancel =
      window.confirm(
        "Are you sure you want to cancel this order?"
      );

    if (!confirmCancel) {
      return;
    }

    try {
      setCancellingId(orderId);

      const buyerId =
        buyer.id || buyer._id;

      const response =
        await axios.put(
          `http://localhost:5000/api/orders/cancel/${orderId}`,
          {
            buyerId,
          }
        );

      const updatedOrder =
        response.data.order;

      setOrders(
        (previousOrders) =>
          previousOrders.map(
            (order) =>
              order._id === orderId
                ? {
                    ...order,
                    status:
                      updatedOrder?.status ||
                      "Cancelled",
                  }
                : order
          )
      );

      alert(
        "Order cancelled successfully."
      );
    } catch (error) {
      console.error(
        "Cancel Order Error:",
        error
      );

      alert(
        error.response?.data
          ?.message ||
          "Order cancel nahi hua."
      );
    } finally {
      setCancellingId(
        null
      );
    }
  };

  // ==========================================
  // STATUS
  // ==========================================

  const getStatusStyle = (
    status
  ) => {
    switch (status) {
      case "Accepted":
        return "bg-green-100 text-green-700";

      case "Rejected":
        return "bg-red-100 text-red-700";

      case "Delivered":
        return "bg-blue-100 text-blue-700";

      case "Cancelled":
        return "bg-gray-200 text-gray-700";

      case "Pending":
      default:
        return "bg-yellow-100 text-yellow-700";
    }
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
    <div className="min-h-screen bg-slate-100 px-6 py-10">

      <div className="max-w-6xl mx-auto">

        <div className="mb-8">

          <p className="text-sm font-semibold text-green-600 uppercase">
            Buyer Account
          </p>

          <h1 className="text-3xl font-bold text-gray-900 mt-1">
            My Orders
          </h1>

          <p className="text-gray-500 mt-2">
            Track your orders and delivery status here.
          </p>

        </div>

        {/* ERROR */}

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-600 rounded-2xl p-5 mb-6">
            {error}
          </div>
        )}

        {/* NO ORDERS */}

        {!error &&
          orders.length === 0 && (
            <div className="bg-white rounded-3xl border border-gray-200 shadow-sm p-12 text-center">

              <div className="text-5xl mb-5">
                📦
              </div>

              <h2 className="text-2xl font-bold text-gray-800">
                No Orders Yet
              </h2>

              <p className="text-gray-500 mt-2">
                Jab aap product order karenge,
                woh yahan dikhega.
              </p>

            </div>
          )}

        {/* ORDERS */}

        {orders.length > 0 && (
          <div className="space-y-5">

            {orders.map((order) => {

              const productImage =
                order.product?.image
                  ? getImageUrl(
                      order.product.image
                    )
                  : "";

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-3xl border border-gray-200 shadow-sm p-5"
                >

                  <div className="flex flex-col md:flex-row gap-5">

                    {/* IMAGE */}

                    <div className="w-full md:w-40 h-40 bg-gray-100 rounded-2xl overflow-hidden flex-shrink-0">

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
                              "MyOrder image failed:",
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

                    {/* DETAILS */}

                    <div className="flex-1">

                      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">

                        <div>

                          <p className="text-xs uppercase font-semibold text-green-600">
                            {order.product?.category ||
                              "Product"}
                          </p>

                          <h2 className="text-xl font-bold text-gray-900 mt-1">
                            {order.product?.name ||
                              "Product unavailable"}
                          </h2>

                        </div>

                        <span
                          className={`px-4 py-2 rounded-full text-sm font-bold w-fit ${getStatusStyle(
                            order.status
                          )}`}
                        >
                          {order.status ||
                            "Pending"}
                        </span>

                      </div>

                      {/* PRICE */}

                      <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-5">

                        <div>
                          <p className="text-sm text-gray-500">
                            Price
                          </p>

                          <p className="font-bold text-gray-900">
                            ₹
                            {order.product?.price ||
                              0}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">
                            Quantity
                          </p>

                          <p className="font-bold text-gray-900">
                            {order.quantity ||
                              1}
                          </p>
                        </div>

                        <div>
                          <p className="text-sm text-gray-500">
                            Total
                          </p>

                          <p className="font-bold text-green-600">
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
                        </div>

                      </div>

                      {/* SELLER */}

                      {order.seller && (
                        <div className="mt-5 p-4 bg-gray-50 rounded-2xl">

                          <p className="text-xs uppercase font-bold text-blue-600">
                            Seller Information
                          </p>

                          <p className="font-bold text-gray-900 mt-2">
                            👤{" "}
                            {order.seller.fullName ||
                              "Seller"}
                          </p>

                          {order.seller.phone && (
                            <p className="text-sm text-gray-600 mt-1">
                              📞{" "}
                              {order.seller.phone}
                            </p>
                          )}

                          {order.seller.location && (
                            <p className="text-sm text-gray-600 mt-1">
                              📍{" "}
                              {order.seller.location}
                            </p>
                          )}

                        </div>
                      )}

                      {/* DELIVERY */}

                      {order.delivery && (
                        <div className="mt-4 p-4 bg-green-50 rounded-2xl">

                          <p className="text-xs uppercase font-bold text-green-700">
                            Delivery Information
                          </p>

                          <p className="text-sm text-gray-700 mt-2">
                            👤{" "}
                            {order.delivery.fullName ||
                              buyer?.fullName ||
                              "Buyer"}
                          </p>

                          <p className="text-sm text-gray-700 mt-1">
                            📞{" "}
                            {order.delivery.phone ||
                              buyer?.phone ||
                              "Phone unavailable"}
                          </p>

                          <p className="text-sm text-gray-700 mt-1">
                            📍{" "}
                            {order.delivery.location ||
                              buyer?.location ||
                              "Location unavailable"}
                          </p>

                          {order.delivery.latitude !==
                            null &&
                            order.delivery.latitude !==
                              undefined &&
                            order.delivery.longitude !==
                              null &&
                            order.delivery.longitude !==
                              undefined && (
                              <p className="text-xs text-gray-400 mt-2">
                                GPS:{" "}
                                {
                                  order.delivery
                                    .latitude
                                }
                                ,{" "}
                                {
                                  order.delivery
                                    .longitude
                                }
                              </p>
                            )}

                        </div>
                      )}

                      {/* DATE */}

                      <div className="mt-4">

                        <p className="text-xs text-gray-400">
                          Order ID:{" "}
                          {order._id}
                        </p>

                        {order.createdAt && (
                          <p className="text-xs text-gray-400 mt-1">
                            Ordered on:{" "}
                            {new Date(
                              order.createdAt
                            ).toLocaleDateString()}
                          </p>
                        )}

                      </div>

                      {/* CANCEL */}

                      {order.status ===
                        "Pending" && (
                        <button
                          onClick={() =>
                            cancelOrder(
                              order._id
                            )
                          }
                          disabled={
                            cancellingId ===
                            order._id
                          }
                          className="mt-5 px-5 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 rounded-xl font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {cancellingId ===
                          order._id
                            ? "Cancelling..."
                            : "Cancel Order"}
                        </button>
                      )}

                      {/* STATUS MESSAGE */}

                      {order.status ===
                        "Cancelled" && (
                        <div className="mt-5 p-3 bg-gray-100 rounded-xl text-sm text-gray-600">
                          This order has been cancelled.
                        </div>
                      )}

                      {order.status ===
                        "Accepted" && (
                        <div className="mt-5 p-3 bg-green-50 rounded-xl text-sm text-green-700">
                          Seller has accepted your order.
                        </div>
                      )}

                      {order.status ===
                        "Rejected" && (
                        <div className="mt-5 p-3 bg-red-50 rounded-xl text-sm text-red-600">
                          Seller has rejected your order.
                        </div>
                      )}

                      {order.status ===
                        "Delivered" && (
                        <div className="mt-5 p-3 bg-blue-50 rounded-xl text-sm text-blue-700">
                          Your order has been delivered.
                        </div>
                      )}

                    </div>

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

export default MyOrder;