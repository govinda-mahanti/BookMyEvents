
import { Link } from "react-router-dom";
import {
  CalendarDays,
  Mail,
  MapPin,
  Phone,
  Globe,
  Camera,
  MessageCircle,
} from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-gray-950 text-gray-300">
      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        {/* Footer Main Content */}
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">

          {/* Brand */}
          <div>
            <Link to="/" className="mb-5 inline-flex items-center gap-2">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
                <CalendarDays size={23} />
              </div>

              <span className="text-2xl font-bold tracking-tight text-white">
                Event<span className="text-indigo-500">ify</span>
              </span>
            </Link>

            <p className="max-w-xs text-sm leading-7 text-gray-400">
              Discover exciting events, connect with people, and create
              unforgettable memories. Your next experience starts here.
            </p>

            {/* Social Links */}
            <div className="mt-6 flex items-center gap-3">
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Facebook"
                className="rounded-lg bg-gray-800 p-2.5 transition hover:bg-indigo-600 hover:text-white"
              >
                <Globe size={18} />
              </a>

              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Instagram"
                className="rounded-lg bg-gray-800 p-2.5 transition hover:bg-indigo-600 hover:text-white"
              >
                <Camera size={18} />
              </a>

              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="Twitter"
                className="rounded-lg bg-gray-800 p-2.5 transition hover:bg-indigo-600 hover:text-white"
              >
                <MessageCircle size={18} />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-lg font-semibold text-white">
              Quick Links
            </h3>

            <ul className="space-y-3 text-sm">
              <li>
                <Link to="/" className="transition hover:text-indigo-400">
                  Home
                </Link>
              </li>

              <li>
                <Link to="/events" className="transition hover:text-indigo-400">
                  Explore Events
                </Link>
              </li>

              <li>
                <Link to="/about" className="transition hover:text-indigo-400">
                  About Us
                </Link>
              </li>

              <li>
                <Link to="/profile" className="transition hover:text-indigo-400">
                  My Bookings
                </Link>
              </li>
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-5 text-lg font-semibold text-white">
              Categories
            </h3>

            <ul className="space-y-3 text-sm">
              <li>
                <Link
                  to="/events?category=Music"
                  className="transition hover:text-indigo-400"
                >
                  Music
                </Link>
              </li>

              <li>
                <Link
                  to="/events?category=Technology"
                  className="transition hover:text-indigo-400"
                >
                  Technology
                </Link>
              </li>

              <li>
                <Link
                  to="/events?category=Business"
                  className="transition hover:text-indigo-400"
                >
                  Business
                </Link>
              </li>

              <li>
                <Link
                  to="/events?category=Sports"
                  className="transition hover:text-indigo-400"
                >
                  Sports
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-lg font-semibold text-white">
              Contact Us
            </h3>

            <ul className="space-y-4 text-sm text-gray-400">
              <li className="flex items-start gap-3">
                <Mail size={18} className="mt-0.5 shrink-0 text-indigo-400" />
                <a
                  href="mailto:support@eventify.com"
                  className="transition hover:text-indigo-400"
                >
                  support@eventify.com
                </a>
              </li>

              <li className="flex items-start gap-3">
                <Phone size={18} className="mt-0.5 shrink-0 text-indigo-400" />
                <a
                  href="tel:+911234567890"
                  className="transition hover:text-indigo-400"
                >
                  +91 12345 67890
                </a>
              </li>

              <li className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-indigo-400" />
                <span>Bengaluru, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Footer */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-gray-800 pt-7 text-center sm:flex-row">
          <p className="text-sm text-gray-500">
            © {new Date().getFullYear()} Eventify. All rights reserved.
          </p>

          <div className="flex gap-6 text-sm text-gray-500">
            <Link to="/about" className="transition hover:text-indigo-400">
              Privacy Policy
            </Link>

            <Link to="/about" className="transition hover:text-indigo-400">
              Terms & Conditions
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
