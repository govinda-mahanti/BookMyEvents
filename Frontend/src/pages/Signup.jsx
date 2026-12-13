import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CheckCircle,
  Eye,
  EyeOff,
  Lock,
  Mail,
  User,
} from "lucide-react";

import { authAPI } from "../api/axios";

/* ------------------------------------------------------------------ */
/*  Theme                                                              */
/* ------------------------------------------------------------------ */
const C = {
  teal: "#0E9AA7",
  coral: "#F04E59",
  amber: "#F5A623",
  cream: "#FBF7EE",
  ink: "#211A1D",
};

const BRAND = "BookMyEvent";

// Save your illustration as public/login.png (or change this path)
const AUTH_ART = "/login.png";

/* ------------------------------------------------------------------ */
/*  Decorative pieces                                                  */
/* ------------------------------------------------------------------ */
const Blob = ({ color, className = "", style }) => (
  <svg
    viewBox="0 0 200 200"
    className={`pointer-events-none absolute ${className}`}
    style={style}
    aria-hidden="true"
  >
    <path
      fill={color}
      d="M44.7,-58.4C57.9,-48.6,68.5,-34.4,72.6,-18.5C76.7,-2.6,74.3,14.9,66.2,28.9C58.1,42.9,44.3,53.4,29.2,60.6C14.1,67.8,-2.3,71.7,-17.8,68.3C-33.3,64.9,-47.9,54.2,-57.6,40.5C-67.3,26.8,-72.1,10.1,-69.7,-5.3C-67.3,-20.7,-57.7,-34.8,-45.3,-44.8C-32.9,-54.8,-17.7,-60.7,-1.2,-59.2C15.3,-57.7,31.5,-68.2,44.7,-58.4Z"
      transform="translate(100 100)"
    />
  </svg>
);

const Squiggle = ({ color = C.amber, className = "" }) => (
  <svg
    width="120"
    height="26"
    viewBox="0 0 120 26"
    className={className}
    aria-hidden="true"
  >
    <path
      d="M3 20c18-6 36-10 58-12M10 14c22 4 42 4 64 0M30 22c24-6 50-8 86-6"
      stroke={color}
      strokeWidth="3.5"
      strokeLinecap="round"
      fill="none"
    />
  </svg>
);

const Diamond = ({ color, className = "" }) => (
  <span
    className={`pointer-events-none absolute block h-3.5 w-3.5 rotate-45 ${className}`}
    style={{ background: color }}
    aria-hidden="true"
  />
);

/* ------------------------------------------------------------------ */
/*  Shell                                                              */
/* ------------------------------------------------------------------ */
/**
 * Shared layout for Login / Signup.
 */
const AuthShell = ({ children, heading }) => (
  <div
    className="relative min-h-screen overflow-hidden"
    style={{
      background: C.cream,
      color: C.ink,
      fontFamily: "'Plus Jakarta Sans', system-ui, sans-serif",
    }}
  >
    <style>{`
      @import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
      .auth-grain {
        background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='220' height='220'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35  0 0 0 0 .22  0 0 0 0 .1  0 0 0 .55 0'/></filter><rect width='100%' height='100%' filter='url(%23n)'/></svg>");
      }
    `}</style>

    {/* paper grain */}
    <div
      className="auth-grain pointer-events-none absolute inset-0 z-[5] opacity-[0.07] mix-blend-multiply"
      aria-hidden="true"
    />

    {/* background shapes */}
    <Blob color={C.amber} className="-left-28 -top-16 h-72 w-72 md:h-96 md:w-96" />
    <Blob
      color={C.coral}
      className="-left-44 top-[24%] hidden h-80 w-80 lg:block"
      style={{ transform: "rotate(35deg)" }}
    />
    <Blob color={C.amber} className="-right-24 -top-24 h-72 w-72 md:h-96 md:w-96" />
    <Blob color={C.teal} className="-right-10 -top-28 h-56 w-56 opacity-90" />
    <Blob
      color={C.coral}
      className="-bottom-24 -right-20 h-72 w-72 md:h-[26rem] md:w-[26rem]"
      style={{ transform: "rotate(160deg)" }}
    />
    <Blob
      color={C.teal}
      className="-bottom-28 right-24 hidden h-64 w-64 md:block"
      style={{ transform: "rotate(70deg)" }}
    />
    <Blob
      color={C.amber}
      className="-bottom-24 right-[34%] hidden h-52 w-52 lg:block"
    />
    <Diamond color={C.teal} className="left-6 top-9" />
    <Diamond color={C.amber} className="left-14 top-6 opacity-70" />

    {/* artwork (desktop only): wide illustration anchored bottom-left */}
    <img
      src={AUTH_ART}
      alt=""
      className="pointer-events-none absolute bottom-0 left-0 z-[1] hidden h-auto lg:block"
      style={{ width: "min(60vw, 88vh, 980px)" }}
    />

    {/* content */}
    <main className="relative z-10 mx-auto grid max-w-7xl items-center gap-8 px-5 pb-14 pt-10 lg:min-h-screen lg:grid-cols-2 lg:px-8 lg:pb-10">
      <div className="lg:self-start lg:pt-10">{heading}</div>

      <div className="flex justify-center lg:justify-end">
        <div className="w-full max-w-[450px] rounded-[28px] border border-white/60 bg-[#FFFBF1]/90 p-7 shadow-[0_24px_60px_-24px_rgba(33,26,29,0.35)] backdrop-blur sm:p-9">
          {children}
        </div>
      </div>
    </main>
  </div>
);


/* ------------------------------------------------------------------ */
/*  Form pieces                                                        */
/* ------------------------------------------------------------------ */
const fieldBox =
  "flex items-center gap-3 rounded-2xl border border-[#211A1D]/10 bg-[#FBF1D9]/60 px-4 py-3.5 shadow-sm transition focus-within:border-[#0E9AA7] focus-within:ring-4 focus-within:ring-[#0E9AA7]/15";

const Field = ({
  id,
  name,
  type = "text",
  label,
  icon: Icon,
  value,
  onChange,
  placeholder,
  autoComplete,
}) => (
  <div>
    <label htmlFor={id} className="sr-only">
      {label}
    </label>
    <div className={fieldBox}>
      <Icon size={20} className="shrink-0 text-[#211A1D]" />
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        className="w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-[#211A1D]/55"
      />
    </div>
  </div>
);

const PasswordField = ({
  id,
  name,
  label,
  value,
  onChange,
  placeholder,
  autoComplete,
}) => {
  const [show, setShow] = useState(false);

  return (
    <div>
      <label htmlFor={id} className="sr-only">
        {label}
      </label>
      <div className={fieldBox}>
        <Lock size={20} className="shrink-0 text-[#211A1D]" />
        <input
          id={id}
          name={name}
          type={show ? "text" : "password"}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          className="w-full min-w-0 bg-transparent text-[15px] outline-none placeholder:text-[#211A1D]/55"
        />
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          aria-label={show ? "Hide password" : "Show password"}
          className="shrink-0 text-[#211A1D]/70 transition hover:text-[#211A1D]"
        >
          {show ? <Eye size={20} /> : <EyeOff size={20} />}
        </button>
      </div>
    </div>
  );
};

const Alert = ({ type = "error", children }) => {
  const ok = type === "success";
  const info = type === "info";
  const color = ok ? "#07707A" : info ? "#8A5A00" : "#B3262F";
  const bg = ok ? `${C.teal}22` : info ? `${C.amber}30` : `${C.coral}22`;

  return (
    <div
      role={ok || info ? "status" : "alert"}
      className="flex items-start gap-2.5 rounded-2xl p-3.5 text-sm font-medium"
      style={{ background: bg, color }}
    >
      {ok ? (
        <CheckCircle size={18} className="mt-0.5 shrink-0" />
      ) : (
        <AlertCircle size={18} className="mt-0.5 shrink-0" />
      )}
      <p>{children}</p>
    </div>
  );
};

const PrimaryButton = ({ loading, loadingText, children }) => (
  <button
    type="submit"
    disabled={loading}
    className="flex w-full items-center justify-center gap-2 rounded-full py-4 text-[15px] font-bold text-white shadow-lg shadow-[#F04E59]/30 transition hover:-translate-y-0.5 hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
    style={{ background: C.coral }}
  >
    {loading ? (
      loadingText
    ) : (
      <>
        {children}
        <ArrowRight size={18} />
      </>
    )}
  </button>
);

const TermsNote = ({ prefix }) => (
  <p className="mt-6 text-center text-[13px] leading-6 text-[#211A1D]/80">
    {prefix}
    <br />
    <Link to="/about" className="font-semibold" style={{ color: C.coral }}>
      Terms of Service
    </Link>{" "}
    and{" "}
    <Link to="/about" className="font-semibold" style={{ color: C.coral }}>
      Privacy Policy
    </Link>
    .
  </p>
);

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */

const emptyForm = {
  name: "",
  email: "",
  password: "",
  confirmPassword: "",
};

const Signup = () => {
  const navigate = useNavigate();
  const redirectTimer = useRef(null);

  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => () => clearTimeout(redirectTimer.current), []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (
      !formData.name.trim() ||
      !formData.email.trim() ||
      !formData.password.trim() ||
      !formData.confirmPassword.trim()
    ) {
      setError("Please fill in all fields");
      return;
    }

    if (formData.password.length < 6) {
      setError("Password must be at least 6 characters");
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    try {
      setLoading(true);

      // Everyone who signs up here is a regular user.
      // Admin accounts should be created on the server / in the database.
      await authAPI.register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
        role: "user",
      });

      setSuccess("Registration successful! Redirecting you to login...");
      setFormData(emptyForm);

      redirectTimer.current = setTimeout(() => navigate("/login"), 1500);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthShell
      heading={
        <div>
          <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight sm:text-6xl lg:text-[60px]">
            Join {BRAND}
          </h1>
          <p className="mt-4 max-w-xs text-lg leading-7 text-[#211A1D]/85">
            Be a part of the ultimate event community!
          </p>
          <Squiggle color={C.amber} className="mt-5" />
        </div>
      }
    >
      <div className="text-center">
        <h2 className="text-3xl font-extrabold tracking-tight">Create Account</h2>
        <p className="mt-3 text-[15px] text-[#211A1D]/80">
          Sign up to explore and book events
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-7 space-y-3.5" noValidate>
        <Field
          id="name"
          name="name"
          label="Full name"
          icon={User}
          value={formData.name}
          onChange={handleChange}
          placeholder="Full Name"
          autoComplete="name"
        />

        <Field
          id="email"
          name="email"
          type="email"
          label="Email address"
          icon={Mail}
          value={formData.email}
          onChange={handleChange}
          placeholder="Email Address"
          autoComplete="email"
        />

        <PasswordField
          id="password"
          name="password"
          label="Password"
          value={formData.password}
          onChange={handleChange}
          placeholder="Password"
          autoComplete="new-password"
        />

        <PasswordField
          id="confirmPassword"
          name="confirmPassword"
          label="Confirm password"
          value={formData.confirmPassword}
          onChange={handleChange}
          placeholder="Confirm Password"
          autoComplete="new-password"
        />

        {error && <Alert>{error}</Alert>}
        {success && <Alert type="success">{success}</Alert>}

        <PrimaryButton loading={loading} loadingText="Registering...">
          Sign Up
        </PrimaryButton>
      </form>

      <p className="mt-5 text-center text-[15px] text-[#211A1D]/85">
        Already have an account?{" "}
        <Link
          to="/login"
          className="font-bold transition hover:underline"
          style={{ color: C.coral }}
        >
          Login
        </Link>
      </p>

      <TermsNote prefix="By signing up, you agree to our" />
    </AuthShell>
  );
};

export default Signup;