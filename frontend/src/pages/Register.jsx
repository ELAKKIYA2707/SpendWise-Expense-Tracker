import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet, UserRound, Mail, Lock, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const navigate = useNavigate();
  const { register, loading } = useAuth();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Password must contain at least 8 characters.");
      return;
    }

    try {
      await register(fullName.trim(), email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="brand">
          <div className="brand-mark"><Wallet size={23} /></div>
          <div className="brand-name">Spend<span>Wise</span></div>
        </div>

        <h1>Your financial journey starts <span>here.</span></h1>
        <p>
          Build smarter spending habits, keep track of every rupee,
          and make your financial goals achievable.
        </p>
      </div>

      <div className="auth-form-side">
        <motion.form
          className="auth-form"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2>Create account</h2>
          <p>Join SpendWise and manage your money smarter.</p>

          {error && <p className="negative">{error}</p>}

          <div className="form-group">
            <label>Full name</label>
            <div style={{ position: "relative" }}>
              <UserRound size={16} style={{ position: "absolute", left: 13, top: 13, color: "#9292aa" }} />
              <input
                className="form-input"
                style={{ paddingLeft: 39 }}
                placeholder="Your full name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Email address</label>
            <div style={{ position: "relative" }}>
              <Mail size={16} style={{ position: "absolute", left: 13, top: 13, color: "#9292aa" }} />
              <input
                className="form-input"
                style={{ paddingLeft: 39 }}
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label>Password</label>
            <div style={{ position: "relative" }}>
              <Lock size={16} style={{ position: "absolute", left: 13, top: 13, color: "#9292aa" }} />
              <input
                className="form-input"
                style={{ paddingLeft: 39 }}
                type="password"
                placeholder="Minimum 8 characters"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={8}
                required
              />
            </div>
          </div>

          <button className="primary-button" disabled={loading}>
            {loading ? "Creating account..." : "Create Account"}
            <ArrowRight size={16} />
          </button>

          <div className="auth-switch">
            Already have an account? <Link to="/login">Sign in</Link>
          </div>
        </motion.form>
      </div>
    </div>
  );
}