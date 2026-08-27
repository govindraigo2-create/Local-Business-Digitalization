import React, { useState } from "react";
import { useNavigate } from "react-router-dom";

const Home = () => {
  const [liked, setLiked] = useState(false);
  const navigate = useNavigate();

  const handleJoin = (role) => {
    navigate(`/register/${role}`);
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Hero Section */}
      <section className="w-full max-w-6xl mx-auto px-6 sm:px-10 pt-12 sm:pt-16">
        <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-10">
          <div className="text-center md:text-left">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-gray-900 leading-tight">
              Empowering Local <br />
              Businesses. <br />
              Connecting Local People
            </h1>
            <p className="mt-6 text-gray-600 text-base sm:text-lg max-w-md mx-auto md:mx-0 leading-7">
              Sorta helps local shops go digital and customers find everything nearby.
            </p>
          </div>

          <div className="flex justify-center md:justify-end">
            <img
              src="https://cdn-icons-png.flaticon.com/512/3081/3081559.png"
              alt="Local Shop"
              className="w-72 sm:w-80 md:w-96 lg:w-[28rem] h-auto object-contain"
            />
          </div>
        </div>
      </section>

      {/* Join Section */}
      <section className="w-full max-w-6xl mx-auto px-6 sm:px-10 mt-12 sm:mt-16">
        <h2 className="text-center text-2xl sm:text-3xl font-semibold text-gray-800 mb-8">
          I want to join as
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-10">
          {/* Buyer Card */}
          <div className="bg-white border border-gray-200 rounded-xl shadow hover:shadow-lg transition p-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                <span className="text-3xl">🛒</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">Buyer</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Shop from local businesses <br /> near you
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleJoin("buyer")}
              className="block text-center mt-6 w-full sm:w-3/4 mx-auto bg-green-600 hover:bg-green-700 text-white font-medium py-2.5 rounded-md transition cursor-pointer"
            >
              Continue as Buyer
            </button>
          </div>

          {/* Seller Card */}
          <div className="bg-white border border-gray-200 rounded-xl shadow hover:shadow-lg transition p-6">
            <div className="flex items-center gap-5">
              <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center shrink-0">
                <span className="text-3xl">🏪</span>
              </div>
              <div>
                <h3 className="text-lg font-bold text-gray-800">Seller</h3>
                <p className="text-sm text-gray-500 mt-1">
                  Grow your business <br /> online
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => handleJoin("seller")}
              className="block text-center mt-6 w-full sm:w-3/4 mx-auto bg-blue-500 hover:bg-blue-600 text-white font-medium py-2.5 rounded-md transition cursor-pointer"
            >
              Continue as Seller
            </button>
          </div>
        </div>
      </section>

      {/* Footer Section */}
      <footer className="w-full max-w-6xl mx-auto px-6 sm:px-10 mt-auto pt-12 pb-8">
        <div className="border-t border-gray-200 pt-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
              <span className="text-xl">🛡️</span>
              <span>Safe & Secure</span>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
              <button
                type="button"
                onClick={() => setLiked(!liked)}
                className="text-2xl focus:outline-none active:scale-90 transition cursor-pointer"
                aria-label="Support Local Businesses"
              >
                <span className={liked ? "text-red-500" : "text-gray-600"}>
                  {liked ? "♥" : "♡"}
                </span>
              </button>
              <span>Support Local Businesses</span>
            </div>

            <div className="flex items-center justify-center gap-2 text-sm text-gray-600">
              <span className="text-xl">🙂</span>
              <span>Easy to Use</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Home;
