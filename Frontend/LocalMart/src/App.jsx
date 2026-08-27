import "./App.css";

import {
  Routes,
  Route,
  useLocation,
} from "react-router-dom";

import Home from "./page/home/Home";
import Help from "./page/home/Help";
import About from "./page/home/About";

import Navbar from "./components/Navbar";
import Signup from "./Registration/Signup";

// ================= BUYER =================

import BuyerHome from "./Registration/Buyer/BuyerHome";
import Cart from "./Registration/Buyer/Cart";
import MyOrder from "./Registration/Buyer/MyOrder";
import MyProfile from "./Registration/Buyer/MyProfile";
import BuyerNavbar from "./Registration/Buyer/BuyerNavbar";

// ================= SELLER =================

import Dashboard from "./Registration/Seller/Dashboard";
import AddProduct from "./Registration/Seller/AddProduct";
import MyProducts from "./Registration/Seller/MyProducts";
import SellerProfile from "./Registration/Seller/MyProfile";
import Orders from "./Registration/Seller/Orders";
import SellerNavbar from "./Registration/Seller/SellerNavbar";

// ==================================================
// APP
// ==================================================

function App() {
  const location = useLocation();

  const hideNavbar =
    location.pathname.startsWith("/register") ||
    location.pathname.startsWith("/buyer") ||
    location.pathname.startsWith("/seller");

  return (
    <>
      {/* ================= NAVBAR ================= */}

      {location.pathname.startsWith("/buyer") ? (
        <BuyerNavbar />
      ) : location.pathname.startsWith("/seller") ? (
        <SellerNavbar />
      ) : (
        !hideNavbar && <Navbar />
      )}

      {/* ================= ROUTES ================= */}

      <Routes>

        {/* HOME */}

        <Route path="/" element={<Home />} />
        <Route path="/about" element={<About />} />
        <Route path="/help" element={<Help />} />

        {/* ================= SIGNUP ================= */}

        <Route
          path="/register/buyer"
          element={<Signup />}
        />

        <Route
          path="/register/seller"
          element={<Signup />}
        />

        {/* ================= BUYER ================= */}

        <Route
          path="/buyer"
          element={<BuyerHome />}
        />

        <Route
          path="/buyer/cart"
          element={<Cart />}
        />

        <Route
          path="/buyer/orders"
          element={<MyOrder />}
        />

        <Route
          path="/buyer/profile"
          element={<MyProfile />}
        />

        {/* ================= SELLER ================= */}

        <Route
          path="/seller/dashboard"
          element={<Dashboard />}
        />

        <Route
          path="/seller/add-product"
          element={<AddProduct />}
        />

        <Route
          path="/seller/my-products"
          element={<MyProducts />}
        />

        <Route
          path="/seller/profile"
          element={<SellerProfile />}
        />

        <Route
          path="/seller/orders"
          element={<Orders />}
        />

      </Routes>
    </>
  );
}

export default App;