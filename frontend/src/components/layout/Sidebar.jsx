
import { NavLink, useNavigate } from "react-router-dom";

import {
  Wallet,
  LayoutDashboard,
  ArrowLeftRight,
  TrendingUp,
  PiggyBank,
  ChartNoAxesCombined,
  UserRound,
  CircleHelp,
  Settings,
  X
} from "lucide-react";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/expenses", label: "Expenses", icon: ArrowLeftRight },
  { to: "/income", label: "Income", icon: TrendingUp },
  { to: "/budgets", label: "Budgets", icon: PiggyBank },
  { to: "/reports", label: "Reports & Analytics", icon: ChartNoAxesCombined },
  { to: "/profile", label: "My Profile", icon: UserRound }
];

export default function Sidebar({ open, close }) {
  const navigate = useNavigate();

  const exploreSpendWise = () => {
    navigate("/reports");
    close?.();
  };

  return (
    <aside className={`sidebar ${open ? "open" : ""}`}>

      {/* Brand */}
      <div className="brand">
        <div className="brand-mark">
          <Wallet size={23} />
        </div>

        <div className="brand-name">
          Spend<span>Wise</span>
        </div>

        <button
          className="icon-button mobile-menu"
          onClick={close}
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      {/* Main Navigation */}
      <div className="nav-label">MAIN MENU</div>

      <nav className="nav-list">
        {links.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/"}
            onClick={close}
            className={({ isActive }) =>
              `nav-link ${isActive ? "active" : ""}`
            }
          >
            <Icon size={18} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Sidebar Bottom */}
      <div className="sidebar-bottom">

        {/* Settings - Above Explore SpendWise */}
        <NavLink
          to="/profile"
          onClick={close}
          className="nav-link"
        >
          <Settings size={18} />
          <span>Settings</span>
        </NavLink>

        {/* Explore SpendWise Card - At the Bottom */}
        <div className="help-card">

          <CircleHelp size={21} color="#f5c66a" />

          <p>
            Take control of your money. Build better financial habits every day.
          </p>

          <button onClick={exploreSpendWise}>
            Explore SpendWise
          </button>

        </div>

      </div>

    </aside>
  );
}
