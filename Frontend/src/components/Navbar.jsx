import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useSelector } from "react-redux";
import { ArrowRight, Menu, Search, UserRound, X } from "lucide-react";

import Logo from "./Logo";

const Navbar = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [searchText, setSearchText] = useState("");
  const navigate = useNavigate();

  const { isAuthenticated, user } = useSelector((state) => state.auth);

  const navLinks = [
    { name: "Home", path: "/" },
    { name: "Events", path: "/events" },
 

  ];

  const linkClass = ({ isActive }) =>
    `relative pb-1 text-[15px] font-semibold transition-colors ${
      isActive ? "text-[#F04E59]" : "text-[#211A1D] hover:text-[#F04E59]"
    }`;

  

  return (
    <header className="sticky top-0 z-50 w-full border-b border-[#211A1D]/10 bg-[#FBF7EE]/95 backdrop-blur-md">
      <nav
        className="mx-auto flex h-20 max-w-7xl items-center justify-between px-5 lg:px-8"
        aria-label="Main navigation"
      >
        <Logo onClick={() => setIsMenuOpen(false)} />

        {/* Desktop links */}
        <div className="hidden items-center gap-9 md:flex">
          {navLinks.map((link) => (
            <NavLink key={link.path} to={link.path} end className={linkClass}>
              {({ isActive }) => (
                <>
                  {link.name}
                  {isActive && (
                    <span className="absolute inset-x-0 -bottom-0.5 h-[2.5px] rounded-full bg-[#F04E59]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </div>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
       

          {isAuthenticated ? (
            <>
              <Link
                to="/profile"
                aria-label="Profile"
                title={user?.name || "My Profile"}
                className="flex h-11 w-11 items-center justify-center rounded-full border border-[#211A1D]/10 bg-white/60 text-[#211A1D] transition hover:border-[#F04E59] hover:text-[#F04E59]"
              >
                <UserRound size={21} />
              </Link>

              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-full bg-[#211A1D] px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5"
              >
                Book Event
                <ArrowRight size={16} />
              </Link>
            </>
          ) : (
            <>
              <Link
                to="/login"
                className="rounded-full px-4 py-2.5 text-sm font-semibold text-[#211A1D] transition hover:text-[#F04E59]"
              >
                Login
              </Link>

              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-full bg-[#211A1D] px-5 py-3 text-sm font-semibold text-white transition hover:-translate-y-0.5"
              >
                Sign Up
                <ArrowRight size={16} />
              </Link>
            </>
          )}
        </div>

        {/* Mobile button */}
        <button
          type="button"
          aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMenuOpen}
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className="flex h-11 w-11 items-center justify-center rounded-full bg-white/60 text-[#211A1D] md:hidden"
        >
          {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="border-t border-[#211A1D]/10 bg-[#FBF7EE] px-5 py-5 shadow-lg md:hidden">
          

          <div className="flex flex-col gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.path}
                to={link.path}
                end
                onClick={() => setIsMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-3 font-semibold ${
                    isActive ? "bg-[#F04E59]/10 text-[#F04E59]" : "text-[#211A1D]"
                  }`
                }
              >
                {link.name}
              </NavLink>
            ))}
          </div>

          <div className="mt-4 flex flex-col gap-3 border-t border-[#211A1D]/10 pt-4">
            {isAuthenticated ? (
              <Link
                to="/profile"
                onClick={() => setIsMenuOpen(false)}
                className="flex items-center justify-center gap-2 rounded-full bg-[#0E9AA7]/10 px-4 py-3 font-semibold text-[#0E9AA7]"
              >
                <UserRound size={19} />
                My Profile
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-full border-2 border-[#211A1D]/20 px-4 py-3 text-center font-semibold"
                >
                  Login
                </Link>
                <Link
                  to="/signup"
                  onClick={() => setIsMenuOpen(false)}
                  className="rounded-full bg-[#F04E59] px-4 py-3 text-center font-semibold text-white"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
};

export default Navbar;
