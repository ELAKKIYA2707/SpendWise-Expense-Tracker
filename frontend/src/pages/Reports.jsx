
import { useEffect, useMemo, useState } from "react";
import {
  Download,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  CalendarDays,
  FileSpreadsheet
} from "lucide-react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell
} from "recharts";

import api from "../api/axios";
import "../styles/reports.css";

const COLORS = [
  "#a78bfa",
  "#f5c66a",
  "#34d399",
  "#60a5fa",
  "#fb7185",
  "#f97316",
  "#2dd4bf",
  "#c084fc"
];

export default function Reports() {
  const today = new Date();

  const [month, setMonth] = useState(today.getMonth() + 1);
  const [year, setYear] = useState(today.getFullYear());

  const [expenses, setExpenses] = useState([]);
  const [incomes, setIncomes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const [expenseResponse, incomeResponse] = await Promise.all([
        api.get("/expenses"),
        api.get("/incomes")
      ]);

      setExpenses(
        Array.isArray(expenseResponse.data)
          ? expenseResponse.data
          : []
      );

      setIncomes(
        Array.isArray(incomeResponse.data)
          ? incomeResponse.data
          : []
      );
    } catch (err) {
      console.error("Reports loading error:", err);
      setError("Unable to load reports. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const isSelectedMonth = (dateValue) => {
    if (!dateValue) return false;

    const date = new Date(dateValue + "T00:00:00");

    return (
      date.getMonth() + 1 === month &&
      date.getFullYear() === year
    );
  };

  const monthlyExpenses = useMemo(
    () => expenses.filter(item => isSelectedMonth(item.expenseDate)),
    [expenses, month, year]
  );

  const monthlyIncomes = useMemo(
    () => incomes.filter(item => isSelectedMonth(item.incomeDate)),
    [incomes, month, year]
  );

  const totalExpenses = monthlyExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const totalIncome = monthlyIncomes.reduce(
    (sum, item) => sum + Number(item.amount || 0),
    0
  );

  const savings = totalIncome - totalExpenses;

  const savingsRate = totalIncome > 0
    ? (savings / totalIncome) * 100
    : 0;

  const categoryData = useMemo(() => {
    const grouped = {};

    monthlyExpenses.forEach(item => {
      const name = item.categoryName || "Other";

      grouped[name] = (grouped[name] || 0) +
        Number(item.amount || 0);
    });

    return Object.entries(grouped).map(([name, value]) => ({
      name,
      value
    }));
  }, [monthlyExpenses]);

  const monthlyChartData = useMemo(() => {
    return Array.from({ length: 6 }, (_, index) => {
      const date = new Date(year, month - 6 + index, 1);
      const selectedMonth = date.getMonth() + 1;
      const selectedYear = date.getFullYear();

      const income = incomes
        .filter(item => {
          if (!item.incomeDate) return false;
          const d = new Date(item.incomeDate + "T00:00:00");

          return d.getMonth() + 1 === selectedMonth &&
            d.getFullYear() === selectedYear;
        })
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

      const expense = expenses
        .filter(item => {
          if (!item.expenseDate) return false;
          const d = new Date(item.expenseDate + "T00:00:00");

          return d.getMonth() + 1 === selectedMonth &&
            d.getFullYear() === selectedYear;
        })
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

      return {
        month: date.toLocaleString("en-IN", { month: "short" }),
        income,
        expenses: expense
      };
    });
  }, [expenses, incomes, month, year]);

  const formatCurrency = (amount) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0
    }).format(amount);

  const exportCSV = () => {
    const rows = [
      ["Type", "Date", "Category / Source", "Description", "Amount"],
      ...monthlyIncomes.map(item => [
        "Income",
        item.incomeDate || "",
        item.source || item.categoryName || "",
        item.description || "",
        item.amount || 0
      ]),
      ...monthlyExpenses.map(item => [
        "Expense",
        item.expenseDate || "",
        item.categoryName || "Other",
        item.description || "",
        item.amount || 0
      ])
    ];

    const csv = rows.map(row =>
      row.map(value =>
        `"${String(value).replace(/"/g, '""')}"`
      ).join(",")
    ).join("\n");

    const blob = new Blob([csv], {
      type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `SpendWise_Report_${month}_${year}.csv`;
    link.click();

    URL.revokeObjectURL(url);
  };

  const changeMonth = (value) => {
    const [selectedYear, selectedMonth] = value.split("-");
    setYear(Number(selectedYear));
    setMonth(Number(selectedMonth));
  };

  const selectedMonthValue =
    `${year}-${String(month).padStart(2, "0")}`;

  if (loading) {
    return (
      <div className="reports-loading">
        Loading your financial reports...
      </div>
    );
  }

  return (
    <div className="page-content reports-page">

      <div className="reports-header">
        <div>
          <h1 className="page-heading">Reports & Analytics</h1>
          <p className="page-description">
            Understand your income, expenses and savings.
          </p>
        </div>

        <div className="reports-actions">
          <div className="report-month-picker">
            <CalendarDays size={17} />
            <input
              type="month"
              value={selectedMonthValue}
              onChange={e => changeMonth(e.target.value)}
            />
          </div>

          <button className="report-export-btn" onClick={exportCSV}>
            <Download size={17} />
            Export CSV
          </button>
        </div>
      </div>

      {error && (
        <div className="reports-error">
          {error}
          <button onClick={fetchReports}>Retry</button>
        </div>
      )}

      <div className="report-stats-grid">

        <div className="report-stat-card income-stat">
          <div className="report-stat-top">
            <span>Total Income</span>
            <div className="report-stat-icon">
              <TrendingUp size={21} />
            </div>
          </div>
          <h2>{formatCurrency(totalIncome)}</h2>
          <p>Income received this month</p>
        </div>

        <div className="report-stat-card expense-stat">
          <div className="report-stat-top">
            <span>Total Expenses</span>
            <div className="report-stat-icon">
              <TrendingDown size={21} />
            </div>
          </div>
          <h2>{formatCurrency(totalExpenses)}</h2>
          <p>Money spent this month</p>
        </div>

        <div className="report-stat-card savings-stat">
          <div className="report-stat-top">
            <span>Net Savings</span>
            <div className="report-stat-icon">
              <PiggyBank size={21} />
            </div>
          </div>
          <h2>{formatCurrency(savings)}</h2>
          <p>{savings >= 0 ? "Remaining after expenses" : "Expenses exceed income"}</p>
        </div>

        <div className="report-stat-card rate-stat">
          <div className="report-stat-top">
            <span>Savings Rate</span>
            <div className="report-stat-icon">
              <Wallet size={21} />
            </div>
          </div>
          <h2>{savingsRate.toFixed(1)}%</h2>
          <p>Percentage of income saved</p>
        </div>

      </div>

      <div className="reports-chart-grid">

        <div className="report-panel">
          <div className="report-panel-heading">
            <div>
              <h3>Income vs Expenses</h3>
              <p>Monthly financial comparison</p>
            </div>
            <TrendingUp size={20} />
          </div>

          <div className="report-chart">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={monthlyChartData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.07)"
                />
                <XAxis
                  dataKey="month"
                  stroke="#9292aa"
                  fontSize={11}
                />
                <YAxis
                  stroke="#9292aa"
                  fontSize={10}
                />
                <Tooltip
                  formatter={value => formatCurrency(value)}
                  contentStyle={{
                    background: "#19182d",
                    border: "1px solid #393650",
                    borderRadius: 10,
                    color: "#fff"
                  }}
                />
                <Bar
                  dataKey="income"
                  name="Income"
                  fill="#34d399"
                  radius={[5, 5, 0, 0]}
                />
                <Bar
                  dataKey="expenses"
                  name="Expenses"
                  fill="#fb7185"
                  radius={[5, 5, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="report-panel">
          <div className="report-panel-heading">
            <div>
              <h3>Expense Breakdown</h3>
              <p>Spending by category</p>
            </div>
            <FileSpreadsheet size={20} />
          </div>

          {categoryData.length > 0 ? (
            <>
              <div className="report-pie-chart">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={categoryData}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={65}
                      outerRadius={100}
                      paddingAngle={3}
                    >
                      {categoryData.map((item, index) => (
                        <Cell
                          key={item.name}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={value => formatCurrency(value)}
                      contentStyle={{
                        background: "#19182d",
                        border: "1px solid #393650",
                        borderRadius: 10,
                        color: "#fff"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="report-category-list">
                {categoryData.map((item, index) => (
                  <div className="report-category-item" key={item.name}>
                    <span
                      className="category-dot"
                      style={{
                        background: COLORS[index % COLORS.length]
                      }}
                    />
                    <span className="category-name">{item.name}</span>
                    <strong>{formatCurrency(item.value)}</strong>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <div className="report-empty">
              No expense data for this month.
            </div>
          )}
        </div>

      </div>

      <div className="report-panel report-transactions">
        <div className="report-panel-heading">
          <div>
            <h3>Monthly Transactions</h3>
            <p>All income and expenses for the selected month</p>
          </div>
          <span className="report-transaction-count">
            {monthlyExpenses.length + monthlyIncomes.length} transactions
          </span>
        </div>

        <div className="report-table-wrapper">
          <table className="report-table">
            <thead>
              <tr>
                <th>Type</th>
                <th>Description</th>
                <th>Category / Source</th>
                <th>Date</th>
                <th>Amount</th>
              </tr>
            </thead>

            <tbody>
              {[
                ...monthlyIncomes.map(item => ({
                  ...item,
                  reportType: "Income",
                  reportDate: item.incomeDate,
                  reportCategory: item.source || item.categoryName || "Income"
                })),
                ...monthlyExpenses.map(item => ({
                  ...item,
                  reportType: "Expense",
                  reportDate: item.expenseDate,
                  reportCategory: item.categoryName || "Other"
                }))
              ]
                .sort((a, b) =>
                  new Date(b.reportDate) - new Date(a.reportDate)
                )
                .map((item, index) => (
                  <tr key={`${item.reportType}-${item.id || index}`}>
                    <td>
                      <span className={`report-type ${item.reportType.toLowerCase()}`}>
                        {item.reportType}
                      </span>
                    </td>
                    <td>{item.description || "—"}</td>
                    <td>{item.reportCategory}</td>
                    <td>{item.reportDate || "—"}</td>
                    <td className={item.reportType === "Income" ? "positive-amount" : "negative-amount"}>
                      {item.reportType === "Income" ? "+" : "-"}
                      {formatCurrency(Number(item.amount || 0))}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>

          {monthlyExpenses.length === 0 && monthlyIncomes.length === 0 && (
            <div className="report-empty">
              No transactions found for this month.
            </div>
          )}
        </div>
      </div>

    </div>
  );
}
