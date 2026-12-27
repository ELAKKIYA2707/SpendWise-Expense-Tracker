
import { useEffect, useState } from "react";
import {
  Wallet, Target, TrendingUp, TrendingDown, Plus,
  Trash2, ChevronLeft, ChevronRight, AlertTriangle,
  CheckCircle, PiggyBank, RefreshCw
} from "lucide-react";
import api from "../api/axios";
import "../styles/budgets.css";

const money = (value) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value || 0));

export default function Budgets() {
  const today = new Date();

  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());
  const [budgets, setBudgets] = useState([]);
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [amount, setAmount] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("overall");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const monthName = new Date(year, month - 1).toLocaleString("en-IN", {
    month: "long",
  });

  const loadData = async () => {
    setLoading(true);
    setError("");

    try {
      const [budgetRes, summaryRes, categoryRes] = await Promise.all([
        api.get(`/budgets?month=${month}&year=${year}`),
        api.get(`/budgets/summary?month=${month}&year=${year}`),
        api.get("/categories"),
      ]);

      setBudgets(Array.isArray(budgetRes.data) ? budgetRes.data : []);
      setSummary(summaryRes.data || null);

      const allCategories = Array.isArray(categoryRes.data)
        ? categoryRes.data
        : [];

      setCategories(
        allCategories.filter((category) => category.type === "EXPENSE")
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to load budget information. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [month, year]);

  const changeMonth = (direction) => {
    const date = new Date(year, month - 1 + direction, 1);
    setMonth(date.getMonth() + 1);
    setYear(date.getFullYear());
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!amount || Number(amount) <= 0) {
      setError("Please enter a valid budget amount.");
      return;
    }

    setSaving(true);

    try {
      await api.post("/budgets", {
        amount: Number(amount),
        month,
        year,
        categoryId:
          selectedCategory === "overall"
            ? null
            : Number(selectedCategory),
      });

      setAmount("");
      setMessage("Budget saved successfully!");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to save budget. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this budget?")) {
      return;
    }

    try {
      await api.delete(`/budgets/${id}`);
      setMessage("Budget deleted successfully.");
      await loadData();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to delete this budget."
      );
    }
  };

  const getStatus = (percentage) => {
    if (percentage >= 100) return "exceeded";
    if (percentage >= 80) return "warning";
    return "safe";
  };

  const overallBudget = budgets.find((b) => !b.categoryId);
  const categoryBudgets = budgets.filter((b) => b.categoryId);

  return (
    <div className="budgets-page">
      <div className="budget-page-header">
        <div>
          <span className="budget-eyebrow">FINANCIAL PLANNING</span>
          <h1>Monthly Budgets</h1>
          <p>Plan your spending and stay in control of your money.</p>
        </div>

        <div className="budget-month-selector">
          <button onClick={() => changeMonth(-1)} aria-label="Previous month">
            <ChevronLeft size={19} />
          </button>
          <div>
            <strong>{monthName}</strong>
            <span>{year}</span>
          </div>
          <button onClick={() => changeMonth(1)} aria-label="Next month">
            <ChevronRight size={19} />
          </button>
        </div>
      </div>

      {error && <div className="budget-message error">{error}</div>}
      {message && <div className="budget-message success">{message}</div>}

      {loading ? (
        <div className="budget-loading">
          <RefreshCw className="spin" size={25} />
          <p>Loading your budgets...</p>
        </div>
      ) : (
        <>
          <div className="budget-summary-grid">
            <div className="budget-summary-card">
              <div className="budget-summary-icon purple">
                <Wallet size={22} />
              </div>
              <span>Total Budget</span>
              <h2>{money(summary?.totalBudget)}</h2>
              <small>Planned spending limit</small>
            </div>

            <div className="budget-summary-card">
              <div className="budget-summary-icon orange">
                <TrendingDown size={22} />
              </div>
              <span>Total Spent</span>
              <h2>{money(summary?.totalSpent)}</h2>
              <small>Expenses recorded this month</small>
            </div>

            <div className="budget-summary-card">
              <div className="budget-summary-icon green">
                <PiggyBank size={22} />
              </div>
              <span>Remaining</span>
              <h2>{money(summary?.remaining)}</h2>
              <small>Available budget balance</small>
            </div>

            <div className="budget-summary-card">
              <div className="budget-summary-icon blue">
                <Target size={22} />
              </div>
              <span>Budget Used</span>
              <h2>{Number(summary?.percentageUsed || 0).toFixed(1)}%</h2>
              <small>Percentage of budget spent</small>
            </div>
          </div>

          <div className="budget-content-grid">
            <section className="budget-panel budget-form-panel">
              <div className="budget-panel-heading">
                <div>
                  <h2>Create a Budget</h2>
                  <p>Set a spending limit for this month.</p>
                </div>
                <div className="budget-heading-icon">
                  <Plus size={20} />
                </div>
              </div>

              <form onSubmit={handleSave} className="budget-form">
                <label>Budget Amount (₹)</label>
                <input
                  type="number"
                  min="0.01"
                  step="0.01"
                  placeholder="Enter amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />

                <label>Budget Type</label>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="overall">Overall Monthly Budget</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>

                <div className="budget-period-note">
                  <Target size={17} />
                  <span>
                    This budget applies to {monthName} {year}.
                  </span>
                </div>

                <button type="submit" disabled={saving}>
                  {saving ? "Saving..." : "Save Budget"}
                  {!saving && <Plus size={18} />}
                </button>
              </form>
            </section>

            <section className="budget-panel overall-panel">
              <div className="budget-panel-heading">
                <div>
                  <h2>Overall Budget Progress</h2>
                  <p>Your monthly spending overview.</p>
                </div>
                <div className="budget-heading-icon">
                  <TrendingUp size={20} />
                </div>
              </div>

              {overallBudget ? (
                <>
                  <div className="overall-budget-amount">
                    <div>
                      <span>Amount spent</span>
                      <h2>{money(overallBudget.spent)}</h2>
                    </div>
                    <div className="overall-budget-limit">
                      <span>Budget limit</span>
                      <strong>{money(overallBudget.amount)}</strong>
                    </div>
                  </div>

                  <div className="budget-progress-track large">
                    <div
                      className={`budget-progress-fill ${getStatus(
                        Number(overallBudget.percentageUsed || 0)
                      )}`}
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(0, Number(overallBudget.percentageUsed || 0))
                        )}%`,
                      }}
                    />
                  </div>

                  <div className="budget-progress-labels">
                    <span>
                      {Number(overallBudget.percentageUsed || 0).toFixed(1)}%
                      used
                    </span>
                    <span>{money(overallBudget.remaining)} remaining</span>
                  </div>

                  <div className={`budget-status ${getStatus(
                    Number(overallBudget.percentageUsed || 0)
                  )}`}>
                    {Number(overallBudget.percentageUsed || 0) >= 100 ? (
                      <AlertTriangle size={18} />
                    ) : Number(overallBudget.percentageUsed || 0) >= 80 ? (
                      <AlertTriangle size={18} />
                    ) : (
                      <CheckCircle size={18} />
                    )}
                    <span>
                      {Number(overallBudget.percentageUsed || 0) >= 100
                        ? "You have exceeded your monthly budget."
                        : Number(overallBudget.percentageUsed || 0) >= 80
                        ? "Warning: You have used at least 80% of your budget."
                        : "Great! Your spending is within your budget."}
                    </span>
                  </div>
                </>
              ) : (
                <div className="budget-empty">
                  <PiggyBank size={38} />
                  <h3>No overall budget set</h3>
                  <p>Create an overall monthly budget to track your spending.</p>
                </div>
              )}
            </section>
          </div>

          <section className="budget-panel category-budget-panel">
            <div className="budget-panel-heading">
              <div>
                <h2>Category Budgets</h2>
                <p>Track spending limits for individual categories.</p>
              </div>
              <span className="budget-count">{categoryBudgets.length} budgets</span>
            </div>

            {categoryBudgets.length === 0 ? (
              <div className="budget-empty">
                <Target size={38} />
                <h3>No category budgets yet</h3>
                <p>Create a category budget using the form above.</p>
              </div>
            ) : (
              <div className="category-budget-grid">
                {categoryBudgets.map((budget) => {
                  const percentage = Number(budget.percentageUsed || 0);
                  const status = getStatus(percentage);

                  return (
                    <div className="category-budget-card" key={budget.id}>
                      <div className="category-budget-top">
                        <div className="category-budget-title">
                          <div className="category-budget-icon">
                            <Target size={19} />
                          </div>
                          <div>
                            <h3>{budget.categoryName}</h3>
                            <span>Monthly limit</span>
                          </div>
                        </div>

                        <button
                          className="budget-delete-button"
                          onClick={() => handleDelete(budget.id)}
                          title="Delete budget"
                          aria-label={`Delete ${budget.categoryName} budget`}
                        >
                          <Trash2 size={17} />
                        </button>
                      </div>

                      <div className="category-budget-numbers">
                        <strong>{money(budget.spent)}</strong>
                        <span>of {money(budget.amount)}</span>
                      </div>

                      <div className="budget-progress-track">
                        <div
                          className={`budget-progress-fill ${status}`}
                          style={{
                            width: `${Math.min(100, Math.max(0, percentage))}%`,
                          }}
                        />
                      </div>

                      <div className="category-budget-bottom">
                        <span>{percentage.toFixed(1)}% used</span>
                        <span>{money(budget.remaining)} left</span>
                      </div>

                      {status !== "safe" && (
                        <div className={`category-warning ${status}`}>
                          <AlertTriangle size={15} />
                          {status === "exceeded"
                            ? "Budget exceeded"
                            : "Approaching budget limit"}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
}
