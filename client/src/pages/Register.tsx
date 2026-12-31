import { useState } from "react";
import type { FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export const Register = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(name, email, password);
      navigate("/");
    } catch {
      setError("Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth_split_page auth_split_page--register">
      <div className="auth_form_half">
        <form className="auth_form" onSubmit={handleSubmit}>
          <div className="auth_form_header">
            <h2 className="auth_form_title">Create Account</h2>
            <p className="auth_form_lead">Join thousands of food lovers</p>
          </div>

          <div className="auth_field">
            <label className="auth_label" htmlFor="register-name">
              Name
            </label>
            <input
              id="register-name"
              className="auth_input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              required
              autoComplete="name"
            />
          </div>

          <div className="auth_field">
            <label className="auth_label" htmlFor="register-email">
              Email Address
            </label>
            <input
              id="register-email"
              className="auth_input"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              required
              autoComplete="email"
            />
          </div>

          <div className="auth_field auth_field--last">
            <label className="auth_label" htmlFor="register-password">
              Password
            </label>
            <input
              id="register-password"
              className="auth_input"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min. 6 characters"
              required
              autoComplete="new-password"
            />
          </div>

          <button type="submit" className="auth_submit" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
          </button>

          {error && <p className="auth_error">{error}</p>}

          <p className="auth_footer_text auth_footer_text--spaced">
            Already have an account?{" "}
            <Link to="/login" className="auth_footer_link">
              Sign In
            </Link>
          </p>
        </form>
      </div>

      <div className="auth_brand_half">
        <h1 className="auth_brand_title">BiteBasket</h1>
        <p className="auth_brand_tagline">Join our food community</p>
        <img
          className="auth_brand_image"
          src="https://cdn.dummyjson.com/recipe-images/3.webp"
          alt="Delicious food"
        />
        <p className="auth_brand_quote">
          Share recipes. Save favorites. Cook with confidence.
        </p>
      </div>
    </div>
  );
};