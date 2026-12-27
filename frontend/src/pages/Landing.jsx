
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

import {
  Wallet,
  ArrowRight,
  TrendingUp,
  ShieldCheck,
  PieChart,
  Target,
  ChartNoAxesCombined,
  CreditCard,
  CircleDollarSign,
  Sparkles,
  CheckCircle2,
  Menu
} from "lucide-react";

import "../styles/landing.css";

const features = [
  {
    icon: CreditCard,
    title: "Smart Expense Tracking",
    description:
      "Track every expense, organize spending by category, and understand where your money goes.",
    color: "purple"
  },
  {
    icon: TrendingUp,
    title: "Income Management",
    description:
      "Keep all your income sources organized and see how your finances grow over time.",
    color: "gold"
  },
  {
    icon: Target,
    title: "Monthly Budgets",
    description:
      "Set monthly spending limits, monitor your progress, and stay within your budget.",
    color: "green"
  },
  {
    icon: PieChart,
    title: "Powerful Reports",
    description:
      "Visualize your financial habits with charts, category breakdowns, and useful insights.",
    color: "blue"
  }
];

const benefits = [
  "One place for all your finances",
  "Easy-to-understand financial insights",
  "Track income and expenses effortlessly",
  "Stay in control of your monthly budget"
];

export default function Landing() {
  return (
    <div className="landing-page">

      {/* Navigation */}
      <header className="landing-navbar">
        <Link to="/" className="landing-brand">
          <div className="landing-brand-icon">
            <Wallet size={23} />
          </div>
          <span>Spend<span className="brand-gold">Wise</span></span>
        </Link>

        <nav className="landing-nav-links">
          <a href="#features">Features</a>
          <a href="#about">Why SpendWise</a>
          <a href="#preview">Preview</a>
        </nav>

        <div className="landing-nav-actions">
          <Link to="/login" className="landing-login-link">
            Log in
          </Link>
          <Link to="/register" className="landing-register-button">
            Get Started <ArrowRight size={16} />
          </Link>
        </div>

        <Link to="/login" className="landing-mobile-menu" aria-label="Login">
          <Menu size={23} />
        </Link>
      </header>

      {/* Hero Section */}
      <section className="landing-hero">

        <div className="hero-glow hero-glow-one"></div>
        <div className="hero-glow hero-glow-two"></div>

        <div className="hero-content">

          <motion.div
            className="hero-badge"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <Sparkles size={15} />
            Your smarter financial journey starts here
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 35 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.15 }}
          >
            Take control of your money.
            <br />
            <span>Build your brighter future.</span>
          </motion.h1>

          <motion.p
            className="hero-description"
            initial={{ opacity: 0, y: 25 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            Manage expenses, track income, plan budgets, and understand
            your financial habits — all from one beautifully simple place.
          </motion.p>

          <motion.div
            className="hero-buttons"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.45 }}
          >
            <Link to="/register" className="hero-primary-button">
              Start Managing Money <ArrowRight size={18} />
            </Link>

            <Link to="/login" className="hero-secondary-button">
              Sign In
            </Link>
          </motion.div>

          <motion.div
            className="hero-trust"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.8 }}
          >
            <ShieldCheck size={17} />
            <span>Your finances, organized in one place</span>
          </motion.div>

        </div>

        {/* Animated Finance Dashboard Illustration */}
        <motion.div
          className="hero-visual"
          initial={{ opacity: 0, scale: 0.85, x: 40 }}
          animate={{ opacity: 1, scale: 1, x: 0 }}
          transition={{ duration: 1, delay: 0.35 }}
        >

          <div className="floating-orb orb-one"></div>
          <div className="floating-orb orb-two"></div>

          <div className="preview-dashboard">

            <div className="preview-top">
              <div>
                <span className="preview-label">TOTAL BALANCE</span>
                <h2>₹84,250.00</h2>
                <span className="preview-growth">
                  <TrendingUp size={14} /> Financial overview
                </span>
              </div>

              <div className="preview-wallet-icon">
                <Wallet size={23} />
              </div>
            </div>

            <div className="preview-divider"></div>

            <div className="preview-stats">

              <div className="preview-stat">
                <div className="preview-stat-icon income-icon">
                  <TrendingUp size={17} />
                </div>
                <div>
                  <span>Income</span>
                  <strong>₹45,000</strong>
                </div>
              </div>

              <div className="preview-stat">
                <div className="preview-stat-icon expense-icon">
                  <CreditCard size={17} />
                </div>
                <div>
                  <span>Expenses</span>
                  <strong>₹18,500</strong>
                </div>
              </div>

            </div>

            <div className="preview-chart-heading">
              <span>Monthly overview</span>
              <span>Last 6 months</span>
            </div>

            <div className="preview-chart">
              {[38, 57, 43, 75, 59, 88, 68, 96, 72, 84, 62, 91].map(
                (height, index) => (
                  <motion.div
                    key={index}
                    className={`chart-bar ${index % 3 === 0 ? "chart-bar-gold" : ""}`}
                    initial={{ height: 0 }}
                    animate={{ height: `${height}%` }}
                    transition={{
                      duration: 0.8,
                      delay: 0.7 + index * 0.06
                    }}
                  />
                )
              )}
            </div>

            <div className="preview-chart-months">
              <span>Jan</span>
              <span>Feb</span>
              <span>Mar</span>
              <span>Apr</span>
              <span>May</span>
              <span>Jun</span>
            </div>

          </div>

          <motion.div
            className="floating-card floating-income"
            animate={{ y: [0, -12, 0] }}
            transition={{ duration: 4, repeat: Infinity }}
          >
            <div className="floating-card-icon">
              <TrendingUp size={19} />
            </div>
            <div>
              <span>Income tracked</span>
              <strong>+ ₹45,000</strong>
            </div>
          </motion.div>

          <motion.div
            className="floating-card floating-savings"
            animate={{ y: [0, 10, 0] }}
            transition={{ duration: 4.5, repeat: Infinity }}
          >
            <div className="floating-card-icon savings-icon">
              <CircleDollarSign size={19} />
            </div>
            <div>
              <span>Stay on track</span>
              <strong>Smart savings</strong>
            </div>
          </motion.div>

        </motion.div>

      </section>

      {/* Feature Highlights */}
      <section className="landing-highlights">
        <div>
          <Wallet size={21} />
          <span>Expense Tracking</span>
        </div>
        <div>
          <TrendingUp size={21} />
          <span>Income Management</span>
        </div>
        <div>
          <Target size={21} />
          <span>Budget Planning</span>
        </div>
        <div>
          <ChartNoAxesCombined size={21} />
          <span>Financial Reports</span>
        </div>
      </section>

      {/* Features Section */}
      <section className="landing-features" id="features">

        <div className="section-heading">
          <span className="section-eyebrow">WHAT YOU CAN DO</span>
          <h2>
            Everything your money needs.
            <br />
            <span>All in one place.</span>
          </h2>
          <p>
            Simple tools to help you understand, organize, and improve
            the way you manage your money.
          </p>
        </div>

        <div className="feature-grid">
          {features.map((feature, index) => {
            const Icon = feature.icon;

            return (
              <motion.div
                key={feature.title}
                className="feature-card"
                initial={{ opacity: 0, y: 35 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: index * 0.12 }}
                whileHover={{ y: -8 }}
              >
                <div className={`feature-icon ${feature.color}`}>
                  <Icon size={25} />
                </div>

                <h3>{feature.title}</h3>

                <p>{feature.description}</p>

                <Link to="/register" className="feature-link">
                  Get started <ArrowRight size={15} />
                </Link>
              </motion.div>
            );
          })}
        </div>

      </section>

      {/* About Section */}
      <section className="landing-about" id="about">

        <motion.div
          className="about-visual"
          initial={{ opacity: 0, x: -35 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <div className="about-main-card">
            <div className="about-card-top">
              <div className="about-card-icon">
                <PieChart size={22} />
              </div>
              <span>Financial clarity</span>
            </div>

            <h3>Make every rupee count.</h3>

            <p>
              Small steps today can help you build better financial
              habits for tomorrow.
            </p>

            <div className="about-progress">
              <div className="about-progress-label">
                <span>Monthly budget</span>
                <strong>75%</strong>
              </div>
              <div className="about-progress-track">
                <div></div>
              </div>
            </div>

            <div className="about-checks">
              <div><CheckCircle2 size={16} /> Track spending</div>
              <div><CheckCircle2 size={16} /> Plan ahead</div>
              <div><CheckCircle2 size={16} /> Review progress</div>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="about-content"
          initial={{ opacity: 0, x: 35 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <span className="section-eyebrow">WHY SPENDWISE?</span>

          <h2>
            Better money habits.
            <br />
            <span>One step at a time.</span>
          </h2>

          <p>
            Managing money doesn't have to be complicated.
            SpendWise brings your financial activities together
            in one organized workspace.
          </p>

          <div className="benefit-list">
            {benefits.map((benefit) => (
              <div key={benefit}>
                <CheckCircle2 size={18} />
                <span>{benefit}</span>
              </div>
            ))}
          </div>

          <Link to="/register" className="about-button">
            Create Your Account <ArrowRight size={17} />
          </Link>
        </motion.div>

      </section>

      {/* Dashboard Preview */}
      <section className="landing-preview-section" id="preview">
        <div className="preview-section-content">

          <span className="section-eyebrow">YOUR FINANCIAL WORKSPACE</span>

          <h2>
            Your finances.
            <br />
            <span>Clearer than ever.</span>
          </h2>

          <p>
            From daily transactions to monthly reports, SpendWise
            helps you see the bigger picture.
          </p>

          <Link to="/login" className="hero-primary-button">
            Explore Your Dashboard <ArrowRight size={18} />
          </Link>

        </div>
      </section>

      {/* Final CTA */}
      <section className="landing-cta">
        <div className="cta-glow"></div>

        <Sparkles size={25} color="#f5c66a" />

        <h2>Ready to make your money work smarter?</h2>

        <p>
          Start building better financial habits with SpendWise.
        </p>

        <Link to="/register" className="hero-primary-button">
          Get Started for Free <ArrowRight size={18} />
        </Link>
      </section>

      {/* Footer */}
      <footer className="landing-footer">
        <Link to="/" className="landing-brand">
          <div className="landing-brand-icon">
            <Wallet size={21} />
          </div>
          <span>Spend<span className="brand-gold">Wise</span></span>
        </Link>

        <p>Take control of your money. Build your future.</p>

        <div className="footer-links">
          <Link to="/login">Login</Link>
          <Link to="/register">Register</Link>
        </div>

        <span className="footer-copyright">
          © {new Date().getFullYear()} SpendWise. All rights reserved.
        </span>
      </footer>

    </div>
  );
}
