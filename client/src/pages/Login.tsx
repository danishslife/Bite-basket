import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const Login = () => {
  const { login } = useAuth();
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await login(email, password);
      navigate("/");
    } catch {
      setError("Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth_split_page auth_split_page--login">
      <div className="auth_brand_half">
        <h1 className="auth_brand_title">BiteBasket</h1>
        <p className="auth_brand_tagline">Discover. Cook. Enjoy.</p>
        <img
          className="auth_brand_image"
          src="https://cdn.dummyjson.com/recipe-images/1.webp"
          alt="Delicious food"
        />
        <p className="auth_brand_quote auth_brand_quote--italic">
          &quot;The secret ingredient is always love.&quot;
        </p>
      </div>

      <div className="auth_form_half">
        <form className="auth_form" onSubmit={handleSubmit}>
          <div className="auth_form_header">
            <h2 className="auth_form_title">Welcome Back</h2>
            <p className="auth_form_lead">Sign in to your account</p>
          </div>

          <div className="auth_field">
            <label className="auth_label" htmlFor="login-email">
              Email Address
            </label>
            <input
              id="login-email"
              className="auth_input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
            />
          </div>

          <div className="auth_field auth_field--tight">
            <label className="auth_label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              className="auth_input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
            />
          </div>

          <button type="submit" className="auth_submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
          </button>

          {error && <p className="auth_error">{error}</p>}

          <div className="auth_divider">
            <div className="auth_divider_line" />
            <span className="auth_divider_text">or</span>
            <div className="auth_divider_line" />
          </div>

          <p className="auth_footer_text">
            Don&apos;t have an account?{" "}
            <Link to="/register" className="auth_footer_link">
              Register
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};