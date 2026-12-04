import { useState, useEffect } from "react";
import "./AuthExperience.css";
import Icon from "./Icon";
import { authService } from "../services";
import { useLang } from "../context/LanguageContext";

export default function AuthExperience({
  initialMode = "login",
  compact = false,
  onSuccess,
}) {
  const { L } = useLang();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [pin, setPin] = useState("");
  const [pinSent, setPinSent] = useState(false);
  const [pinStatus, setPinStatus] = useState("");
  const [devPinHint, setDevPinHint] = useState("");
  const [countdown, setCountdown] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    setMode(initialMode);
    setError("");
  }, [initialMode]);

  useEffect(() => {
    if (countdown <= 0) return;
    const t = setTimeout(() => setCountdown((c) => c - 1), 1000);
    return () => clearTimeout(t);
  }, [countdown]);

  const handleSendPin = async () => {
    setError("");
    setPinStatus("");
    setDevPinHint("");
    if (!email.trim() || !email.includes("@")) {
      setError("Please enter a valid email address first.");
      return;
    }
    setLoading(true);
    try {
      const res = await authService.sendPin(email.trim());
      setPinSent(true);
      setCountdown(60);
      setPinStatus(res.message || "6-digit PIN sent to your email.");
      if (res.devPin) {
        setDevPinHint(res.devPin);
      }
    } catch (err) {
      setError(err.message || "Could not send verification PIN.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "signup") {
        if (!pinSent || pin.trim().length !== 6) {
          setError("Please request and enter your 6-digit email verification PIN.");
          setLoading(false);
          return;
        }
        const res = await authService.register({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          password,
          pin: pin.trim(),
        });
        onSuccess(res, phone.trim(), "signup", name.trim());
      } else {
        const res = await authService.login(email.trim(), password);
        onSuccess(res, "", "login", "");
      }
    } catch (err) {
      setError(err.message || "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`auth-card-only ${compact ? "auth-card-compact" : ""}`}>
      <div className="auth-card-top">
        <span className="auth-card-logo">
          <img
            src="/camp-favicon.svg"
            alt="CAMP"
            style={{ width: 28, height: 28, display: "block" }}
          />
        </span>
        <div className="auth-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "login"}
            className={mode === "login" ? "active" : ""}
            onClick={() => {
              setMode("login");
              setError("");
            }}
          >
            {L("Log In", "ចូលគណនី")}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "signup"}
            className={mode === "signup" ? "active" : ""}
            onClick={() => {
              setMode("signup");
              setError("");
            }}
          >
            {L("Create Account", "បង្កើតគណនី")}
          </button>
        </div>
      </div>

      <div className="auth-heading">
        <h3>
          {mode === "signup"
            ? L("Create Account", "បង្កើតគណនីថ្មី")
            : L("Welcome Back", "សូមស្វាគមន៍មកវិញ")}
        </h3>
      </div>

      {error && (
        <div className="auth-alert error" role="alert">
          <Icon name="shield" size={16} />
          <span>{error}</span>
        </div>
      )}

      {pinStatus && mode === "signup" && (
        <div className="auth-alert info" role="status">
          <Icon name="check" size={16} />
          <span>
            {pinStatus}
            {devPinHint && (
              <>
                {" "}Dev PIN: <strong>{devPinHint}</strong>
              </>
            )}
          </span>
        </div>
      )}

      <form className="auth-form-grid" onSubmit={handleSubmit}>
        {mode === "signup" && (
          <div className="auth-row-2">
            <label className="auth-field">
              <span>{L("Full Name", "ឈ្មោះពេញ")}</span>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Sokha Meas"
                required
              />
            </label>
            <label className="auth-field">
              <span>{L("Phone", "លេខទូរស័ព្ទ")}</span>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="012 345 678"
                required
              />
            </label>
          </div>
        )}

        <label className="auth-field">
          <span>
            {mode === "signup"
              ? L("Email", "អ៊ីមែល")
              : L("Email or Username", "អ៊ីមែល ឬឈ្មោះគណនី")}
          </span>
          <div className="auth-email-row">
            <input
              type={mode === "signup" ? "email" : "text"}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={
                mode === "signup"
                  ? "you@example.com"
                  : L("Email or username", "អ៊ីមែល ឬឈ្មោះគណនី")
              }
              required
            />
            {mode === "signup" && (
              <button
                type="button"
                className="auth-pin-btn"
                onClick={handleSendPin}
                disabled={loading || countdown > 0}
              >
                {countdown > 0
                  ? `${countdown}s`
                  : pinSent
                    ? L("Resend", "ផ្ញើម្តងទៀត")
                    : L("Send PIN", "ផ្ញើលេខកូដ PIN")}
              </button>
            )}
          </div>
        </label>

        {mode === "signup" && (
          <label className="auth-field auth-pin-reveal">
            <span>{L("6-Digit Email PIN", "លេខកូដ PIN ៦ ខ្ទង់")}</span>
            <input
              type="text"
              inputMode="numeric"
              maxLength={6}
              pattern="\d{6}"
              value={pin}
              onChange={(e) => setPin(e.target.value.replace(/\D/g, "").slice(0, 6))}
              placeholder="••••••"
              className="auth-pin-input"
              required
            />
          </label>
        )}

        <label className="auth-field">
          <span>{L("Password", "ពាក្យសម្ងាត់")}</span>
          <div className="auth-password-wrap">
            <input
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••"
              minLength={6}
              required
            />
            <button
              type="button"
              className="auth-eye-btn"
              onClick={() => setShowPassword((s) => !s)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? L("Hide", "លាក់") : L("Show", "បង្ហាញ")}
            </button>
          </div>
        </label>

        <button type="submit" className="button primary full-width auth-submit-btn" disabled={loading}>
          {loading
            ? L("Please wait…", "សូមរង់ចាំ…")
            : mode === "signup"
              ? L("Verify & Create Account", "ផ្ទៀងផ្ទាត់ និងបង្កើតគណនី")
              : L("Log In", "ចូលគណនី")}
          <Icon name="arrow" size={16} />
        </button>
      </form>
    </div>
  );
}
