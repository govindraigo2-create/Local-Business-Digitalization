import React, { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";

const Signup = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const role = location.pathname.includes("/seller")
    ? "seller"
    : "buyer";

  const isBuyer = role === "buyer";

  const [formData, setFormData] = useState({
    fullName: "",
    email: "",
    phone: "",
    location: "",
    confirmLocation: "",
    password: "",
    confirmPassword: "",
  });

  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  // ==================================================
  // HANDLE CHANGE
  // ==================================================

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    setErrors((prev) => ({
      ...prev,
      [name]: "",
    }));
  };

  // ==================================================
  // SUBMIT
  // ==================================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    const newErrors = {};

    Object.keys(formData).forEach((field) => {
      if (!formData[field].trim()) {
        newErrors[field] = "Please fill the option";
      }
    });

    // PASSWORD MATCH

    if (
      formData.password &&
      formData.confirmPassword &&
      formData.password !== formData.confirmPassword
    ) {
      newErrors.confirmPassword =
        "Passwords do not match";
    }

    // LOCATION MATCH

    if (
      formData.location &&
      formData.confirmLocation &&
      formData.location.trim().toLowerCase() !==
        formData.confirmLocation.trim().toLowerCase()
    ) {
      newErrors.confirmLocation =
        "Location does not match";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    try {
      setLoading(true);

      const response = await fetch(
        "http://localhost:5000/api/auth/signup",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            fullName: formData.fullName.trim(),
            email: formData.email
              .trim()
              .toLowerCase(),
            phone: formData.phone.trim(),
            location: formData.location.trim(),
            password: formData.password,
            role,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok) {
        alert(
          data.message ||
            "Account create nahi hua."
        );
        return;
      }

      // ==================================================
      // SAVE PROFILE
      // ==================================================

      if (!data.user) {
        alert(
          "Account create ho gaya, lekin profile data receive nahi hua."
        );
        return;
      }

      const profileData = {
        id: data.user.id,
        fullName: data.user.fullName,
        email: data.user.email,
        phone: data.user.phone,
        location: data.user.location,
        role: data.user.role,
      };

      // ================= BUYER =================

      if (role === "buyer") {
        localStorage.setItem(
          "buyerProfile",
          JSON.stringify(profileData)
        );

        localStorage.setItem(
          "currentUser",
          JSON.stringify(profileData)
        );

        localStorage.setItem(
          "user",
          JSON.stringify(profileData)
        );

        navigate("/buyer", {
          replace: true,
        });
      }

      // ================= SELLER =================

      else {
        localStorage.setItem(
          "sellerProfile",
          JSON.stringify(profileData)
        );

        localStorage.setItem(
          "currentUser",
          JSON.stringify(profileData)
        );

        localStorage.setItem(
          "user",
          JSON.stringify(profileData)
        );

        navigate("/seller/dashboard", {
          replace: true,
        });
      }
    } catch (error) {
      console.error("Signup Error:", error);

      alert(
        "Server se connect nahi ho pa raha hai. Backend check karo."
      );
    } finally {
      setLoading(false);
    }
  };

  // ==================================================
  // INPUT CLASS
  // ==================================================

  const inputClass = (field) =>
    `w-full px-4 py-3 bg-gray-50 border rounded-xl outline-none transition ${
      errors[field]
        ? "border-red-500 focus:border-red-500"
        : "border-gray-200 focus:bg-white focus:border-green-500"
    }`;

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
      <div className="w-full max-w-6xl min-h-[700px] bg-white rounded-3xl shadow-2xl overflow-hidden flex">

        {/* LEFT */}

        <div
          className={`hidden md:flex md:w-[45%] relative overflow-hidden text-white flex-col justify-center px-12 ${
            isBuyer
              ? "bg-gradient-to-br from-green-600 via-green-600 to-emerald-800"
              : "bg-gradient-to-br from-blue-600 via-blue-600 to-indigo-800"
          }`}
        >
          <div className="absolute -top-24 -left-24 w-72 h-72 bg-white/10 rounded-full" />
          <div className="absolute -bottom-32 -right-20 w-80 h-80 bg-white/10 rounded-full" />
          <div className="absolute top-1/2 -right-20 w-40 h-40 bg-white/5 rounded-full" />

          <div className="relative z-10">
            <div className="w-24 h-24 bg-white/15 backdrop-blur-md rounded-3xl flex items-center justify-center mb-8 border border-white/20 shadow-xl">
              <img
                src="https://cdn-icons-png.flaticon.com/512/3081/3081559.png"
                alt="Shopping"
                className="w-14 h-14 object-contain"
              />
            </div>

            <h1 className="text-4xl lg:text-5xl font-extrabold leading-tight mb-5">
              Create your
              <br />
              account
            </h1>

            <p className="text-white/80 text-lg leading-relaxed max-w-md">
              Join Sorta and discover a simple, secure and better shopping experience.
            </p>

            <div className="mt-10 space-y-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                  ✓
                </div>
                <span>Easy and secure registration</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                  ✓
                </div>
                <span>Personalized experience</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-full bg-white/15 flex items-center justify-center">
                  ✓
                </div>
                <span>Fast and simple access</span>
              </div>
            </div>

            <p className="mt-12 text-sm text-white/80">
              Already have an account?{" "}
              <a
                href="/login"
                className="text-white font-bold underline"
              >
                Login here
              </a>
            </p>
          </div>
        </div>

        {/* RIGHT */}

        <div className="w-full md:w-[55%] flex items-center justify-center p-6 sm:p-10 lg:p-12">

          <div className="w-full max-w-xl">

            <div className="md:hidden text-center mb-8">

              <div
                className={`mx-auto w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
                  isBuyer
                    ? "bg-green-100"
                    : "bg-blue-100"
                }`}
              >
                <img
                  src="https://cdn-icons-png.flaticon.com/512/3081/3081559.png"
                  alt="Shopping"
                  className="w-10 h-10"
                />
              </div>

              <h1 className="text-2xl font-bold">
                Create your account
              </h1>

            </div>

            <div className="mb-8">

              <p
                className={`text-sm font-semibold mb-2 ${
                  isBuyer
                    ? "text-green-600"
                    : "text-blue-600"
                }`}
              >
                GET STARTED
              </p>

              <h2 className="text-3xl font-bold text-gray-900">
                {isBuyer
                  ? "Create Buyer Account"
                  : "Create Seller Account"}
              </h2>

              <p className="text-gray-500 mt-2">
                Fill in your details to create your Sorta account.
              </p>

            </div>

            <form
              className="space-y-5"
              onSubmit={handleSubmit}
              noValidate
            >

              {/* NAME + EMAIL */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Full Name
                  </label>

                  <input
                    type="text"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleChange}
                    placeholder="Enter your name"
                    className={inputClass("fullName")}
                  />

                  {errors.fullName && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.fullName}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Email Address
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    className={inputClass("email")}
                  />

                  {errors.email && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.email}
                    </p>
                  )}
                </div>

              </div>

              {/* PHONE + LOCATION */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Phone Number
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    placeholder="Enter phone number"
                    className={inputClass("phone")}
                  />

                  {errors.phone && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.phone}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Current Location
                  </label>

                  <input
                    type="text"
                    name="location"
                    value={formData.location}
                    onChange={handleChange}
                    placeholder="Enter location"
                    className={inputClass("location")}
                  />

                  {errors.location && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.location}
                    </p>
                  )}
                </div>

              </div>

              {/* CONFIRM LOCATION */}

              <div>

                <label className="block text-sm font-semibold text-gray-700 mb-2">
                  Confirm Location
                </label>

                <input
                  type="text"
                  name="confirmLocation"
                  value={formData.confirmLocation}
                  onChange={handleChange}
                  placeholder="Re-enter location"
                  className={inputClass("confirmLocation")}
                />

                {errors.confirmLocation && (
                  <p className="text-red-500 text-sm mt-1">
                    {errors.confirmLocation}
                  </p>
                )}

              </div>

              {/* PASSWORD */}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Password
                  </label>

                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Enter password"
                    className={inputClass("password")}
                  />

                  {errors.password && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.password}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Confirm Password
                  </label>

                  <input
                    type="password"
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    placeholder="Re-enter password"
                    className={inputClass("confirmPassword")}
                  />

                  {errors.confirmPassword && (
                    <p className="text-red-500 text-sm mt-1">
                      {errors.confirmPassword}
                    </p>
                  )}
                </div>

              </div>

              {/* BUTTON */}

              <button
                type="submit"
                disabled={loading}
                className={`w-full py-3.5 rounded-xl text-white font-bold text-base shadow-lg cursor-pointer transition ${
                  isBuyer
                    ? "bg-green-600 hover:bg-green-700"
                    : "bg-blue-600 hover:bg-blue-700"
                } ${
                  loading
                    ? "opacity-60 cursor-not-allowed"
                    : ""
                }`}
              >
                {loading
                  ? "Creating Account..."
                  : "Create Account"}
              </button>

            </form>

            <p className="text-xs text-gray-400 text-center mt-6">
              By creating an account, you agree to our{" "}
              <span className="text-gray-600 font-medium">
                Terms
              </span>{" "}
              &{" "}
              <span className="text-gray-600 font-medium">
                Privacy Policy
              </span>
              .
            </p>

          </div>
        </div>

      </div>
    </div>
  );
};

export default Signup;