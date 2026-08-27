import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

const BuyerNavbar = () => {
  const navigate = useNavigate();

  const navLinkClass = ({ isActive }) =>
    `px-4 py-2 rounded-lg font-medium transition cursor-pointer ${
      isActive
        ? "bg-green-100 text-green-700"
        : "text-gray-600 hover:bg-gray-100 hover:text-green-600"
    }`;

  // =========================
  // LOGOUT
  // =========================
  const handleLogout = () => {
    // Buyer ki login/profile information remove
    localStorage.removeItem("buyerProfile");
    localStorage.removeItem("user");

    // Agar buyer ke liye koi token save hai
    localStorage.removeItem("buyerToken");
    localStorage.removeItem("token");

    // Website ke starting Home page par bhejo
    navigate("/");
  };

  return (
    <nav className="w-full bg-white border-b border-gray-200 shadow-sm">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">

        {/* LOGO */}
        <NavLink
          to="/buyer"
          className="text-2xl font-extrabold text-green-600 tracking-tight"
        >
          LocalCart
        </NavLink>

        {/* NAVIGATION */}
        <div className="flex items-center gap-2">

          <NavLink
            to="/buyer"
            className={navLinkClass}
          >
            Home
          </NavLink>

          <NavLink
            to="/buyer/cart"
            className={navLinkClass}
          >
            Cart
          </NavLink>

          <NavLink
            to="/buyer/orders"
            className={navLinkClass}
          >
            My Orders
          </NavLink>

          <NavLink
            to="/buyer/profile"
            className={navLinkClass}
          >
            My Profile
          </NavLink>

          {/* LOGOUT BUTTON */}
          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-lg font-medium text-red-600 hover:bg-red-50 hover:text-red-700 transition cursor-pointer"
          >
            Logout
          </button>

        </div>
      </div>
    </nav>
  );
};

export default BuyerNavbar;