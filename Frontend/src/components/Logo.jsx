import { Link } from "react-router-dom";

const NAVY = "#1F2147";
const ORANGE = "#F26A4B";
const CREAM = "#FBF7EE";

/**
 * BookMyEvent logo: ticket + firework burst icon with a serif wordmark.
 * Pure SVG + text, so it stays sharp at any size and needs no image file.
 *
 * - light: use on dark backgrounds (footer). The ticket and "BookMy" turn cream.
 * - showText: set false to render the icon only.
 */
const Logo = ({ light = false, showText = true, onClick }) => {
  const dark = light ? CREAM : NAVY; // main "ink" colour
  const detail = light ? NAVY : CREAM; // details drawn on top of the ink

  return (
    <Link
      to="/"
      onClick={onClick}
      className="flex items-center gap-2"
      aria-label="BookMyEvent Home"
    >
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Lora:wght@700&display=swap');`}</style>

      <svg
        viewBox="0 0 64 64"
        className="h-11 w-11 shrink-0 sm:h-12 sm:w-12"
        aria-hidden="true"
      >
        <defs>
          <clipPath id="bme-ticket-clip">
            <path d="M11 24H47a5 5 0 0 1 5 5v5a4 4 0 0 0 0 8v5a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5v-5a4 4 0 0 0 0-8v-5a5 5 0 0 1 5-5z" />
          </clipPath>
        </defs>

        <g transform="rotate(-14 32 40)">
          {/* firework burst */}
          <g strokeLinecap="round" fill="none" strokeWidth="2.4">
            <path d="M27 21L19 7" stroke={dark} />
            <path d="M29 20L27 3" stroke={dark} />
            <path d="M32 20L37 4" stroke={dark} />
            <path d="M25 22L13 14" stroke={ORANGE} />
            <path d="M34 21L45 10" stroke={ORANGE} />
            <path d="M36 23L50 18" stroke={ORANGE} strokeWidth="2" />
          </g>

          {/* sparkles */}
          <path
            d="M6 10l1.4 3 3 1.4-3 1.4L6 19l-1.4-3.2-3-1.4 3-1.4z"
            fill={ORANGE}
          />
          <path
            d="M50 4l1 2.2 2.2 1-2.2 1L50 10.4l-1-2.2-2.2-1 2.2-1z"
            fill={ORANGE}
          />
          <circle cx="16" cy="9" r="1.3" fill={dark} />
          <circle cx="53" cy="14" r="1.2" fill={ORANGE} />

          {/* ticket */}
          <path
            d="M11 24H47a5 5 0 0 1 5 5v5a4 4 0 0 0 0 8v5a5 5 0 0 1-5 5H11a5 5 0 0 1-5-5v-5a4 4 0 0 0 0-8v-5a5 5 0 0 1 5-5z"
            fill={dark}
          />
          <g clipPath="url(#bme-ticket-clip)">
            <path d="M31 20L60 20L60 62L22 62Z" fill={ORANGE} />
          </g>

          {/* ticket details */}
          <rect
            x="11"
            y="30"
            width="10"
            height="17"
            rx="2.5"
            fill="none"
            stroke={detail}
            strokeWidth="1.6"
          />
          <path
            d="M32 47H44"
            stroke={CREAM}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeDasharray="2.5 3"
          />
          <path
            d="M37 31l1.4 3.1 3.2.5-2.3 2.3.6 3.3-2.9-1.6-2.9 1.6.6-3.3-2.3-2.3 3.2-.5z"
            fill={CREAM}
          />
        </g>
      </svg>

      {showText && (
        <span
          className="text-[22px] font-bold leading-none tracking-tight sm:text-[27px]"
          style={{ fontFamily: "'Lora', Georgia, serif" }}
        >
          <span style={{ color: dark }}>BookMy</span>
          <span style={{ color: ORANGE }}>Event</span>
        </span>
      )}
    </Link>
  );
};

export default Logo;