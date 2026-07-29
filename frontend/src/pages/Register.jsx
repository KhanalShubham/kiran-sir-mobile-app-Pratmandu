import { Link, useNavigate } from "react-router-dom";
import { useMemo, useState } from "react";
import { useAuth } from "../context/AuthContext";

function passwordStrength(pw) {
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[0-9]/.test(pw)) score++;
  if (/[^A-Za-z0-9]/.test(pw)) score++;
  return Math.min(score, 3);
}

const STRENGTH_LABEL = ["Too short", "Weak", "Good", "Strong"];
const STRENGTH_COLOR = ["bg-border", "bg-danger", "bg-warning", "bg-success"];

export default function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();

  const [form, setForm] = useState({
    fullname: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [agreed, setAgreed] = useState(false);
  const [showPass, setShowPass] = useState(false);
  const [err, setErr] = useState("");
  const [loading, setLoading] = useState(false);

  const onChange = (e) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const strength = useMemo(() => passwordStrength(form.password), [form.password]);
  const passwordsMatch = form.confirmPassword.length === 0 || form.password === form.confirmPassword;

  const submit = async (e) => {
    e.preventDefault();
    setErr("");

    if (form.password.length < 6) {
      setErr("Password must be at least 6 characters.");
      return;
    }
    if (form.password !== form.confirmPassword) {
      setErr("Passwords do not match.");
      return;
    }
    if (!agreed) {
      setErr("Please accept the Terms & Conditions to continue.");
      return;
    }

    setLoading(true);
    try {
      await register({
        fullname: form.fullname,
        email: form.email,
        password: form.password,
      });
      navigate("/login");
    } catch (ex) {
      setErr(ex?.response?.data?.message || ex?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="page">
      <main className="container pagepad">
        <div className="authWrap">
          <div className="authLeft">
            <div className="authHero">
              <div className="authHero__badge">Pratmandu</div>
              <h2 className="authHero__title">Join Pratmandu</h2>
              <p className="authHero__sub">
                Create an account to order faster, track deliveries and save
                your favorite restaurants.
              </p>
              <div className="authHero__points">
                <div className="authPoint">
                  <span className="authPoint__dot" />
                  Fast checkout with saved addresses
                </div>
                <div className="authPoint">
                  <span className="authPoint__dot" />
                  Live order tracking
                </div>
                <div className="authPoint">
                  <span className="authPoint__dot" />
                  Exclusive member offers
                </div>
              </div>
            </div>
          </div>

          <div className="authCard">
            <div className="authCard__head">
              <div className="authCard__title">Create account</div>
              <div className="authCard__desc">Register to order food faster</div>
            </div>

            {err ? <div className="authError">{err}</div> : null}

            <form onSubmit={submit} className="authForm">
              <label className="field">
                <span className="field__label">Full name</span>
                <input
                  className="field__input"
                  name="fullname"
                  value={form.fullname}
                  onChange={onChange}
                  placeholder="Your name"
                  autoComplete="name"
                  required
                />
              </label>

              <label className="field">
                <span className="field__label">Email</span>
                <input
                  className="field__input"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={onChange}
                  placeholder="example@gmail.com"
                  autoComplete="email"
                  required
                />
              </label>

              <label className="field">
                <span className="field__label">Password</span>
                <div className="field__pass">
                  <input
                    className="field__input field__input--pass"
                    name="password"
                    type={showPass ? "text" : "password"}
                    value={form.password}
                    onChange={onChange}
                    placeholder="Min 6 characters"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="field__toggle"
                    onClick={() => setShowPass((s) => !s)}
                  >
                    {showPass ? "Hide" : "Show"}
                  </button>
                </div>
                {form.password ? (
                  <div className="flex items-center gap-2 pt-1">
                    <div className="flex h-1.5 flex-1 gap-1">
                      {[0, 1, 2].map((i) => (
                        <span
                          key={i}
                          className={`h-full flex-1 rounded-full transition-colors ${
                            i <= strength - 1 ? STRENGTH_COLOR[strength] : "bg-border"
                          }`}
                        />
                      ))}
                    </div>
                    <span className="text-xs font-semibold text-muted">
                      {STRENGTH_LABEL[strength]}
                    </span>
                  </div>
                ) : null}
              </label>

              <label className="field">
                <span className="field__label">Confirm password</span>
                <input
                  className="field__input"
                  name="confirmPassword"
                  type={showPass ? "text" : "password"}
                  value={form.confirmPassword}
                  onChange={onChange}
                  placeholder="Re-enter your password"
                  autoComplete="new-password"
                  required
                />
                {!passwordsMatch ? (
                  <span className="text-xs font-semibold text-danger">
                    Passwords do not match
                  </span>
                ) : null}
              </label>

              <label className="check cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={agreed}
                  onChange={(e) => setAgreed(e.target.checked)}
                  className="h-4 w-4 rounded border-border accent-brand"
                />
                I agree to the{" "}
                <a href="#" className="text-brand">
                  Terms &amp; Conditions
                </a>
              </label>

              <button
                className="btn btn--primary btn--full authBtn"
                type="submit"
                disabled={loading}
              >
                {loading ? "Creating account..." : "Create account"}
              </button>

              <div className="authAlt">
                Already have an account?{" "}
                <Link className="authAlt__link" to="/login">
                  Login
                </Link>
              </div>
            </form>
          </div>
        </div>
      </main>
    </div>
  );
}
