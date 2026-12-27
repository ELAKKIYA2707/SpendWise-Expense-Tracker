import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Wallet, Mail, Lock, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const navigate = useNavigate();
  const { login, loading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    try {
      await login(email.trim(), password);
      navigate("/", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Check your details.");
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <div className="brand">
          <div className="brand-mark"><Wallet size={23} /></div>
          <div className="brand-name">Spend<span>Wise</span></div>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <h1>Take control of your money. <span>Live wisely.</span></h1>
          <p>
            Track expenses, manage income, plan budgets and understand
            your financial future — all in one beautiful workspace.
          </p>
        </motion.div>
      </div>

      <div className="auth-form-side">
        <motion.form
          className="auth-form"
          onSubmit={handleSubmit}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <h2>Welcome back!</h2>
          <p>Sign in to continue to your SpendWise account.</p>

          {error && <p className="negative">{error}</p>}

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
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <button className="primary-button" disabled={loading}>
            {loading ? "Signing in..." : "Sign In"}
            <ArrowRight size={16} />
          </button>

          <div className="auth-switch">
            Don't have an account? <Link to="/register">Create account</Link>
          </div>
        </motion.form>
      </div>
    </div>
  );
}