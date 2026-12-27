
import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import {
  Wallet,
  TrendingUp,
  TrendingDown,
  PiggyBank,
  Plus,
  Coffee,
  Car,
  ShoppingBag,
  Receipt,
  HeartPulse,
  CircleDollarSign,
  RefreshCw
} from "lucide-react";

import api from "../api/axios";
import StatCard from "../components/dashboard/StatCard";
import ExpenseChart from "../components/dashboard/ExpenseChart";
import IncomeExpenseChart from "../components/dashboard/IncomeExpenseChart";

const formatMoney = (value) =>
  "₹" + Number(value || 0).toLocaleString("en-IN", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  });

const iconForCategory = (name = "") => {
  const value = name.toLowerCase();

  if (value.includes("food") || value.includes("grocer")) return Coffee;
  if (value.includes("transport") || value.includes("travel")) return Car;
  if (value.includes("health") || value.includes("medical")) return HeartPulse;
  if (value.includes("shop")) return ShoppingBag;
  if (value.includes("bill")) return Receipt;

  return CircleDollarSign;
};

export default function Dashboard() {
  // Automatic greeting based on local device time
  const currentHour = new Date().getHours();

  const greeting =
    currentHour >= 5 && currentHour < 12
      ? "Good morning"
      : currentHour >= 12 && currentHour < 17
      ? "Good afternoon"
      : currentHour >= 17 && currentHour < 21
      ? "Good evening"
      : "Good night";

  const [summary, setSummary] = useState({
    totalIncome: 0,
    totalExpenses: 0,
    balance: 0,
    totalExpenseCount: 0,
    totalIncomeCount: 0
  });

  const [expenseResData, setExpenseResData] = useState([]);
  const [incomeResData, setIncomeResData] = useState([]);

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadDashboard = async () => {
    setLoading(true);
    setError("");

    try {
      const [summaryRes, expenseRes, incomeRes] = await Promise.all([
        api.get("/dashboard/summary"),
        api.get("/expenses"),
        api.get("/incomes")
      ]);

      const expenseData = Array.isArray(expenseRes.data)
        ? expenseRes.data
        : [];

      const incomeData = Array.isArray(incomeRes.data)
        ? incomeRes.data
        : [];

      setSummary(summaryRes.data);
      setExpenseResData(expenseData);
      setIncomeResData(incomeData);

      const expenseItems = expenseData.map(item => ({
        id: `expense-${item.id}`,
        title: item.description || "Expense",
        category: item.categoryName || "Expense",
        date: item.expenseDate,
        amount: -Number(item.amount),
        icon: iconForCategory(item.categoryName),
        color: "#fb7185",
        bg: "rgba(251,113,133,.13)",
        sortDate: item.expenseDate
      }));

      const incomeItems = incomeData.map(item => ({
        id: `income-${item.id}`,
        title: item.description || "Income",
        category: item.categoryName || "Income",
        date: item.incomeDate,
        amount: Number(item.amount),
        icon: Wallet,
        color: "#43d9a3",
        bg: "rgba(67,217,163,.13)",
        sortDate: item.incomeDate
      }));

      setTransactions(
        [...expenseItems, ...incomeItems]
          .sort(
            (a, b) =>
              new Date(b.sortDate) - new Date(a.sortDate)
          )
          .slice(0, 6)
      );

    } catch (err) {
      console.error("Dashboard loading error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to load dashboard data. Please check your backend."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const income = Number(summary.totalIncome || 0);
  const expenses = Number(summary.totalExpenses || 0);
  const balance = Number(summary.balance || 0);

  const currentMonth = new Date().toLocaleString("en-IN", {
    month: "long",
    year: "numeric"
  });

  return (
    <motion.div
      className="page-content"
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.35 }}
    >
      {/* Dashboard Header */}
      <div className="welcome-row">
        <div>
          <h1 className="page-heading">
            {greeting}! ✨
          </h1>

          <p className="page-description">
            Here's what's happening with your money today.
          </p>

          <small className="dashboard-period">
            Financial overview · {currentMonth}
          </small>
        </div>

        <div className="dashboard-heading-actions">
          <button
            className="secondary-button dashboard-refresh"
            onClick={loadDashboard}
            disabled={loading}
            title="Refresh dashboard"
          >
            <RefreshCw size={16} />
          </button>

          <button
            className="primary-button"
            onClick={() => window.location.href = "/expenses"}
          >
            <Plus size={16} />
            Add Transaction
          </button>
        </div>
      </div>

      {error && (
        <div className="expense-error">
          {error}
        </div>
      )}

      {loading ? (
        <div className="dashboard-loading">
          Loading your financial overview...
        </div>
      ) : (
        <>
          {/* Financial Statistics */}
          <div className="stats-grid">
            <StatCard
              title="Total Balance"
              amount={formatMoney(balance)}
              note="Available balance"
              icon={Wallet}
              color="#f5c66a"
              background="rgba(245,198,106,.12)"
            />

            <StatCard
              title="Total Income"
              amount={formatMoney(income)}
              note={`${summary.totalIncomeCount || 0} income records`}
              icon={TrendingUp}
              color="#43d9a3"
              background="rgba(67,217,163,.12)"
            />

            <StatCard
              title="Total Expenses"
              amount={formatMoney(expenses)}
              note={`${summary.totalExpenseCount || 0} expense records`}
              icon={TrendingDown}
              color="#fb7185"
              background="rgba(251,113,133,.12)"
              trend="down"
            />

            <StatCard
              title="Net Savings"
              amount={formatMoney(income - expenses)}
              note="Income minus expenses"
              icon={PiggyBank}
              color="#a78bfa"
              background="rgba(167,139,250,.12)"
            />
          </div>

          {/* Real Database Charts */}
          <div className="dashboard-grid">
            <IncomeExpenseChart
              expenses={expenseResData}
              incomes={incomeResData}
            />

            <ExpenseChart
              expenses={expenseResData}
            />
          </div>

          {/* Bottom Dashboard Section */}
          <div className="bottom-grid">

            {/* Recent Transactions */}
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <div className="panel-title">
                    Recent Transactions
                  </div>

                  <div className="panel-subtitle">
                    Your latest money activity
                  </div>
                </div>

                <a
                  href="/expenses"
                  style={{
                    color: "#f5c66a",
                    fontSize: 10,
                    fontWeight: 700
                  }}
                >
                  View all →
                </a>
              </div>

              <div className="transaction-list">
                {transactions.length === 0 ? (
                  <div className="expense-empty">
                    <Wallet size={30} />
                    <p>
                      No transactions yet. Add your first transaction!
                    </p>
                  </div>
                ) : (
                  transactions.map(item => {
                    const Icon = item.icon;

                    return (
                      <div
                        className="transaction"
                        key={item.id}
                      >
                        <div
                          className="transaction-icon"
                          style={{
                            color: item.color,
                            background: item.bg
                          }}
                        >
                          <Icon size={18} />
                        </div>

                        <div className="transaction-info">
                          <div className="transaction-name">
                            {item.title}
                          </div>

                          <div className="transaction-category">
                            {item.category} · {item.date}
                          </div>
                        </div>

                        <div
                          className={`transaction-amount ${
                            item.amount > 0 ? "positive" : ""
                          }`}
                        >
                          {item.amount > 0 ? "+" : "−"}
                          {formatMoney(Math.abs(item.amount))}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

            {/* Financial Overview */}
            <div className="panel">
              <div className="panel-heading">
                <div>
                  <div className="panel-title">
                    Financial Overview
                  </div>

                  <div className="panel-subtitle">
                    Your overall money summary
                  </div>
                </div>

                <PiggyBank size={22} />
              </div>

              <div className="dashboard-overview-row">
                <span>Total income</span>

                <strong className="overview-income">
                  {formatMoney(income)}
                </strong>
              </div>

              <div className="dashboard-overview-row">
                <span>Total expenses</span>

                <strong className="overview-expense">
                  {formatMoney(expenses)}
                </strong>
              </div>

              <div className="dashboard-overview-row">
                <span>Net savings</span>

                <strong>
                  {formatMoney(income - expenses)}
                </strong>
              </div>

              <div className="dashboard-overview-row">
                <span>Expense records</span>

                <strong>
                  {summary.totalExpenseCount || 0}
                </strong>
              </div>

              <div className="dashboard-overview-row">
                <span>Income records</span>

                <strong>
                  {summary.totalIncomeCount || 0}
                </strong>
              </div>

              <button
                className="primary-button dashboard-full-button"
                onClick={() => window.location.href = "/income"}
              >
                <Plus size={16} />
                Add Income
              </button>
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}
