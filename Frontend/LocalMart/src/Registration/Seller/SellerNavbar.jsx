import React from "react";
import { NavLink, useNavigate } from "react-router-dom";

const SellerNavbar = () => {
  const navigate = useNavigate();

  const logout = () => {
    localStorage.removeItem("sellerProfile");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <nav className="bg-green-600 shadow-md">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">

        {/* Logo */}
        <h1
          className="text-2xl font-bold text-white cursor-pointer"
          onClick={() => navigate("/seller/dashboard")}
        >
          LocalCart Seller
        </h1>

        {/* Menu */}
        <div className="flex items-center gap-6 text-white">

          <NavLink
            to="/seller/dashboard"
            className={({ isActive }) =>
              isActive ? "font-bold border-b-2 border-white pb-1" : "hover:text-green-100"
            }
          >
            Dashboard
          </NavLink>

          <NavLink
            to="/seller/add-product"
            className={({ isActive }) =>
              isActive ? "font-bold border-b-2 border-white pb-1" : "hover:text-green-100"
            }
          >
            Add Product
          </NavLink>

          <NavLink
            to="/seller/profile"
            className={({ isActive }) =>
              isActive ? "font-bold border-b-2 border-white pb-1" : "hover:text-green-100"
            }
          >
            My Profile
          </NavLink>

          <NavLink
            to="/seller/orders"
            className={({ isActive }) =>
              isActive ? "font-bold border-b-2 border-white pb-1" : "hover:text-green-100"
            }
          >
            Orders
          </NavLink>

          <button
            onClick={logout}
            className="bg-white text-green-600 px-4 py-2 rounded-lg font-semibold hover:bg-gray-100"
          >
            Logout
          </button>

        </div>
      </div>
    </nav>
  );
};

export default SellerNavbar;