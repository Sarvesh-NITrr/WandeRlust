import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth, UserButton } from "@clerk/react";

export function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const { isSignedIn, isLoaded } = useAuth();
  const navigate = useNavigate();

  const closeMenu = () => setIsOpen(false);

  const goToSignIn = () => {
    closeMenu();
    navigate("/auth");
  };

  const goToSignUp = () => {
    closeMenu();
    navigate("/auth?mode=sign-up");
  };

  const handleListPlace = (e) => {
    e.preventDefault();
    closeMenu();
    if (!isLoaded) return;

    if (isSignedIn) {
      navigate("/new");
    } else {
      // send to auth, and come back to /new after login
      navigate(`/auth?redirect_url=${encodeURIComponent("/new")}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left: Brand Icon + Explore */}
          <div className="flex items-center gap-6">
            <Link
              to="/"
              onClick={closeMenu}
              className="flex items-center gap-2.5"
            >
              <div className="flex items-center justify-center h-8 w-8 rounded-full bg-rose-500 text-white">
                <svg
                  className="h-5 w-5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                >
                  <circle cx="12" cy="12" r="9" />
                  <polygon
                    points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"
                    fill="currentColor"
                    stroke="none"
                  />
                </svg>
              </div>
              <span className="text-xl font-medium text-gray-900">
                Wander Lust
              </span>
            </Link>
          </div>

          {/* Right (Desktop): List your Place + Auth */}
          <div className="hidden md:flex items-center gap-5">
            <a
              href="/new"
              onClick={handleListPlace}
              className="text-sm text-gray-800 hover:text-gray-900 transition-colors"
            >
              List your Place
            </a>

            {isLoaded && (
              <>
                {isSignedIn ? (
                  <UserButton />
                ) : (
                  <div className="flex items-center gap-4">
                    <button
                      type="button"
                      onClick={goToSignUp}
                      className="text-sm font-bold text-gray-900 hover:text-gray-600 cursor-pointer transition-colors"
                    >
                      Signup
                    </button>

                    <button
                      type="button"
                      onClick={goToSignIn}
                      className="text-sm font-bold text-gray-900 hover:text-gray-600 cursor-pointer transition-colors"
                    >
                      Login
                    </button>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Mobile Hamburger Button */}
          <button
            type="button"
            onClick={() => setIsOpen(!isOpen)}
            aria-label="Toggle navigation"
            aria-expanded={isOpen}
            className="md:hidden inline-flex items-center justify-center p-2 rounded-md text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          >
            <svg
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              {isOpen ? (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M6 18L18 6M6 6l12 12"
                />
              ) : (
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              )}
            </svg>
          </button>
        </div>
      </div>

      {/* Mobile Dropdown Menu */}
      {isOpen && (
        <div className="md:hidden border-t border-gray-200 px-4 pt-3 pb-4 space-y-3 bg-white">
          <a
            href="/new"
            onClick={handleListPlace}
            className="block text-sm text-gray-800 hover:text-gray-900"
          >
            List your Place
          </a>

          {isLoaded && (
            <div className="pt-2 border-t border-gray-100">
              {isSignedIn ? (
                <div className="flex items-center gap-3">
                  <UserButton />
                  <span className="text-sm text-gray-700">Account</span>
                </div>
              ) : (
                <div className="flex items-center gap-4">
                  <button
                    type="button"
                    onClick={goToSignUp}
                    className="text-sm font-bold text-gray-900 hover:text-gray-600"
                  >
                    Signup
                  </button>

                  <button
                    type="button"
                    onClick={goToSignIn}
                    className="text-sm font-bold text-gray-900 hover:text-gray-600"
                  >
                    Login
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </nav>
  );
}

export default Navbar;
