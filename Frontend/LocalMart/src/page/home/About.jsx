import React from "react";

const About = () => {
  return (
    <div className="min-h-screen bg-slate-50 text-gray-800">

      <section className="bg-gradient-to-br from-green-50 via-white to-blue-50 px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
        <div className="max-w-6xl mx-auto text-center">
          <span className="inline-block px-4 py-2 bg-green-100 text-green-700 rounded-full text-sm font-semibold mb-5">
            About Our Platform
          </span>

          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-gray-900 leading-tight">
            Empowering Local Businesses,
            <span className="text-green-600">
              {" "}Connecting Local People
            </span>
          </h1>

          <p className="max-w-3xl mx-auto mt-6 text-gray-600 text-base sm:text-lg leading-7 sm:leading-8">
            Local Business Digitization is a location-based platform designed
            to connect local sellers with buyers within the same area. We help
            small businesses build their digital presence and make it easier
            for customers to discover products and services available nearby.
          </p>
        </div>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 py-14 sm:py-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12">

          <div className="bg-white rounded-2xl p-7 sm:p-9 shadow-sm border border-gray-100">
            <div className="w-14 h-14 rounded-xl bg-green-100 flex items-center justify-center text-2xl mb-5">
              🎯
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
              Our Mission
            </h2>

            <p className="text-gray-600 leading-7">
              Our mission is to make digital technology accessible to local
              businesses. Many small shops serve their communities every day
              but do not have a strong online presence. Our platform gives them
              a simple way to showcase their products and reach customers in
              their own locality.
            </p>
          </div>

          <div className="bg-white rounded-2xl p-7 sm:p-9 shadow-sm border border-gray-100">
            <div className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center text-2xl mb-5">
              📍
            </div>

            <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-4">
              Location-Based Connection
            </h2>

            <p className="text-gray-600 leading-7">
              The platform focuses on connecting people within the same
              locality. A buyer can discover products from sellers operating
              in their area, making local shopping more convenient and helping
              businesses serve the communities around them.
            </p>
          </div>

        </div>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 pb-14 sm:pb-16">
        <div className="max-w-6xl mx-auto">

          <div className="text-center mb-10">
            <span className="text-green-600 font-semibold text-sm uppercase tracking-wider">
              What We Provide
            </span>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mt-2">
              Built For Local Communities
            </h2>

            <p className="text-gray-600 mt-4 max-w-2xl mx-auto">
              A simple digital ecosystem where local sellers and buyers can
              connect within their own area.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">

            <div className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm hover:shadow-md transition">
              <div className="w-14 h-14 rounded-xl bg-green-100 flex items-center justify-center text-2xl mb-5">
                🏪
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">
                For Local Sellers
              </h3>

              <p className="text-gray-600 leading-6">
                Create a digital presence, showcase products, and reach
                customers from your own locality.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm hover:shadow-md transition">
              <div className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center text-2xl mb-5">
                🛍️
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">
                For Local Buyers
              </h3>

              <p className="text-gray-600 leading-6">
                Discover products and services offered by businesses available
                in your own area.
              </p>
            </div>

            <div className="bg-white rounded-2xl p-7 border border-gray-100 shadow-sm hover:shadow-md transition">
              <div className="w-14 h-14 rounded-xl bg-purple-100 flex items-center justify-center text-2xl mb-5">
                🤝
              </div>

              <h3 className="text-xl font-bold text-gray-900 mb-3">
                Stronger Local Connection
              </h3>

              <p className="text-gray-600 leading-6">
                Bring buyers and sellers closer by creating a trusted digital
                connection within the same community.
              </p>
            </div>

          </div>
        </div>
      </section>

      <section className="px-5 sm:px-8 lg:px-12 pb-16">
        <div className="max-w-6xl mx-auto">

          <div className="bg-gray-900 rounded-3xl px-6 sm:px-10 lg:px-16 py-12 sm:py-14 text-center">

            <span className="text-green-400 font-semibold text-sm uppercase tracking-wider">
              Our Vision
            </span>

            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white mt-3">
              Discover. Connect. Support Local.
            </h2>

            <p className="max-w-2xl mx-auto mt-5 text-gray-300 leading-7">
              We believe every local business deserves a digital opportunity
              and every customer should be able to easily discover what is
              available around them.
            </p>

          </div>
        </div>
      </section>

    </div>
  );
};

export default About;