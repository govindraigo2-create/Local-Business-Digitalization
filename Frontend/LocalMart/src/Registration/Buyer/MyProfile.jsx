import React, { useEffect, useState } from "react";

const MyProfile = () => {
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    const savedProfile =
      localStorage.getItem("buyerProfile");

    if (!savedProfile) {
      return;
    }

    try {
      const data = JSON.parse(savedProfile);

      if (data && data.role === "buyer") {
        setProfile(data);
      }
    } catch (error) {
      console.error(
        "Profile Error:",
        error
      );
    }
  }, []);

  // ==================================================
  // PROFILE NOT FOUND
  // ==================================================

  if (!profile) {
    return (
      <div className="min-h-screen bg-slate-100 flex items-center justify-center p-6">

        <div className="bg-white rounded-3xl shadow-xl p-10 text-center max-w-md w-full">

          <h2 className="text-2xl font-bold text-gray-800">
            Profile data not found
          </h2>

          <p className="text-gray-500 mt-3">
            Please create your account first.
          </p>

        </div>

      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 px-4 py-10">

      <div className="max-w-3xl mx-auto">

        {/* HEADER */}

        <div className="mb-8">

          <p className="text-sm font-semibold text-green-600 uppercase">
            My Account
          </p>

          <h1 className="text-3xl font-bold text-gray-900 mt-1">
            My Profile
          </h1>

          <p className="text-gray-500 mt-2">
            Your account information
          </p>

        </div>

        {/* PROFILE CARD */}

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">

          {/* PROFILE HEADER */}

          <div className="bg-gradient-to-r from-green-600 to-emerald-700 p-8">

            <div className="flex items-center gap-5">

              <div className="w-20 h-20 rounded-full bg-white flex items-center justify-center">

                <span className="text-3xl font-bold text-green-600">
                  {profile.fullName
                    ?.charAt(0)
                    ?.toUpperCase()}
                </span>

              </div>

              <div>

                <h2 className="text-2xl font-bold text-white">
                  {profile.fullName}
                </h2>

                <p className="text-green-100 mt-1">
                  Buyer Account
                </p>

              </div>

            </div>

          </div>

          {/* PROFILE DATA */}

          <div className="p-8">

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* NAME */}

              <div className="bg-gray-50 rounded-2xl p-5">

                <p className="text-sm text-gray-500 mb-2">
                  Full Name
                </p>

                <p className="text-lg font-semibold text-gray-900">
                  {profile.fullName}
                </p>

              </div>

              {/* EMAIL */}

              <div className="bg-gray-50 rounded-2xl p-5">

                <p className="text-sm text-gray-500 mb-2">
                  Email Address
                </p>

                <p className="text-lg font-semibold text-gray-900 break-all">
                  {profile.email}
                </p>

              </div>

              {/* PHONE */}

              <div className="bg-gray-50 rounded-2xl p-5">

                <p className="text-sm text-gray-500 mb-2">
                  Phone Number
                </p>

                <p className="text-lg font-semibold text-gray-900">
                  {profile.phone}
                </p>

              </div>

              {/* LOCATION */}

              <div className="bg-gray-50 rounded-2xl p-5">

                <p className="text-sm text-gray-500 mb-2">
                  Current Location
                </p>

                <p className="text-lg font-semibold text-gray-900">
                  {profile.location}
                </p>

              </div>

              {/* ROLE */}

              <div className="bg-gray-50 rounded-2xl p-5">

                <p className="text-sm text-gray-500 mb-2">
                  Account Type
                </p>

                <p className="text-lg font-semibold text-green-600 capitalize">
                  {profile.role}
                </p>

              </div>

              {/* USER ID */}

              <div className="bg-gray-50 rounded-2xl p-5">

                <p className="text-sm text-gray-500 mb-2">
                  Account ID
                </p>

                <p className="text-sm font-semibold text-gray-900 break-all">
                  {profile.id}
                </p>

              </div>

            </div>

          </div>

        </div>

      </div>

    </div>
  );
};

export default MyProfile;