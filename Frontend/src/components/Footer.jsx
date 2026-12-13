import { Link } from "react-router-dom";
import { ChevronUp, Heart, Mail, MapPin, Phone } from "lucide-react";

import Logo from "./Logo";

/* lucide-react no longer ships brand icons, so these are inline SVGs */
const svg = {
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 2,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": "true",
};

const InstagramIcon = () => (
  <svg {...svg}>
    <rect x="3" y="3" width="18" height="18" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.5" cy="6.5" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const XIcon = () => (
  <svg {...svg}>
    <path d="M4 4l16 16M20 4L4 20" />
  </svg>
);

const FacebookIcon = () => (
  <svg {...svg}>
    <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V9H6v4h3v8h4v-8h3l1-4h-4V6.5c0-.3.2-.5.5-.5H15z" />
  </svg>
);

const YoutubeIcon = () => (
  <svg {...svg}>
    <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
    <path d="M10 9.5v5l4.5-2.5z" fill="currentColor" stroke="none" />
  </svg>
);

const LinkedinIcon = () => (
  <svg {...svg}>
    <rect x="3" y="3" width="18" height="18" rx="3" />
    <path d="M8 10v6M8 7.5v.01M12 16v-6M12 12.5a2.5 2.5 0 0 1 5 0V16" />
  </svg>
);

const socials = [
  { label: "Instagram", href: "https://instagram.com", Icon: InstagramIcon },
  { label: "X (Twitter)", href: "https://twitter.com", Icon: XIcon },
  { label: "Facebook", href: "https://facebook.com", Icon: FacebookIcon },
  { label: "YouTube", href: "https://youtube.com", Icon: YoutubeIcon },
  { label: "LinkedIn", href: "https://linkedin.com", Icon: LinkedinIcon },
];

const quickLinks = [
  { label: "Home", to: "/" },
  { label: "Explore Events", to: "/events" },
  { label: "About Us", to: "/about" },
  { label: "My Bookings", to: "/profile" },
];

const categories = ["Music", "Technology", "Business", "Sports"];

const linkClass = "transition hover:text-[#F5A623]";

const Footer = () => {
  return (
    <footer className="relative overflow-hidden bg-[#211A1D] text-[#FBF7EE]">
      {/* colour stripe */}
      <div className="flex h-1.5">
        <span className="flex-1 bg-[#0E9AA7]" />
        <span className="flex-1 bg-[#F04E59]" />
        <span className="flex-1 bg-[#F5A623]" />
      </div>

      <div className="mx-auto max-w-7xl px-5 py-14 lg:px-8">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
            <Logo light />
            <p className="mt-2 text-sm font-semibold text-[#FBF7EE]/80">
              Book. Attend. Make Memories.
            </p>
            <p className="mt-4 max-w-xs text-sm leading-7 text-[#FBF7EE]/60">
              Discover exciting events, connect with people, and create
              unforgettable memories. Your next experience starts here.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {socials.map(({ label, href, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={label}
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-white/10 transition hover:bg-[#F04E59]"
                >
                  <Icon />
                </a>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="mb-5 text-lg font-bold">Quick Links</h3>
            <ul className="space-y-3 text-sm text-[#FBF7EE]/70">
              {quickLinks.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className={linkClass}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h3 className="mb-5 text-lg font-bold">Categories</h3>
            <ul className="space-y-3 text-sm text-[#FBF7EE]/70">
              {categories.map((c) => (
                <li key={c}>
                  <Link
                    to={`/events?category=${encodeURIComponent(c)}`}
                    className={linkClass}
                  >
                    {c}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="mb-5 text-lg font-bold">Contact Us</h3>
            <ul className="space-y-4 text-sm text-[#FBF7EE]/70">
              <li className="flex items-start gap-3">
                <Mail size={18} className="mt-0.5 shrink-0 text-[#0E9AA7]" />
                <a href="mailto:support@BookMyEvents.com" className={linkClass}>
                  support@BookMyEvents.com
                </a>
              </li>
              <li className="flex items-start gap-3">
                <Phone size={18} className="mt-0.5 shrink-0 text-[#F04E59]" />
                <a href="tel:+911234567890" className={linkClass}>
                  +91 12345 67890
                </a>
              </li>
              <li className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-[#F5A623]" />
                <span>Bengaluru, India</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom bar */}
        <div className="mt-12 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-7 text-center text-sm text-[#FBF7EE]/60 sm:flex-row">
          <p>© {new Date().getFullYear()} BookMyEvents. All rights reserved.</p>

          <div className="flex gap-6">
            <Link to="/about" className={linkClass}>
              Privacy Policy
            </Link>
            <Link to="/about" className={linkClass}>
              Terms & Conditions
            </Link>
          </div>

          <div className="flex items-center gap-4">
            <p className="flex items-center gap-1.5 text-xs font-semibold tracking-wider">
              LET'S MAKE MORE MEMORIES TOGETHER
              <Heart size={13} fill="#F04E59" className="text-[#F04E59]" />
            </p>
            <button
              type="button"
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              aria-label="Back to top"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/25 transition hover:bg-[#F04E59]"
            >
              <ChevronUp size={17} />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
