import { NavLink } from "react-router-dom";

const Navbar = () => {
  const navLinkStyle = ({ isActive }) =>
    `relative px-5 py-2.5 text-base font-semibold transition-all duration-300 ${
      isActive
        ? "text-blue-600"
        : "text-gray-600 hover:text-blue-600"
    }`;

  return (
    <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/90 shadow-sm backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6">

        <NavLink
          to="/"
          className="text-3xl font-bold tracking-tight text-gray-900"
        >
          Local<span className="text-blue-600">Biz</span>     
        </NavLink>


        <div className="flex items-center gap-3">
          <NavLink to="/" className={navLinkStyle}>
            {({ isActive }) => (
              <>
                Home
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-blue-600" />
                )}
              </>
            )}
          </NavLink>

          <NavLink to="/about" className={navLinkStyle}>
            {({ isActive }) => (
              <>
                About
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-blue-600" />
                )}
              </>
            )}
          </NavLink>

          <NavLink to="/help" className={navLinkStyle}>
            {({ isActive }) => (
              <>
                Help
                {isActive && (
                  <span className="absolute bottom-0 left-1/2 h-0.5 w-6 -translate-x-1/2 rounded-full bg-blue-600" />
                )}
              </>
            )}
          </NavLink>
        </div>

      </div>
    </nav>
  );
};

export default Navbar;