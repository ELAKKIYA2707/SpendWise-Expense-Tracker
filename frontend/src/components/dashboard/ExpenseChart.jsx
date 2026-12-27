
import { useMemo, useState } from "react";
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer
} from "recharts";

const COLORS = [
  "#a78bfa",
  "#f5c66a",
  "#43d9a3",
  "#fb7185",
  "#60a5fa",
  "#f97316",
  "#2dd4bf",
  "#e879f9"
];

const formatMoney = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function ExpenseChart({ expenses = [] }) {
  const [period, setPeriod] = useState("month");

  const data = useMemo(() => {
    const now = new Date();

    const startOfWeek = new Date(now);
    const day = startOfWeek.getDay();
    startOfWeek.setDate(
      startOfWeek.getDate() - (day === 0 ? 6 : day - 1)
    );
    startOfWeek.setHours(0, 0, 0, 0);

    const filtered = expenses.filter(item => {
      if (!item.expenseDate) return false;

      const date = new Date(item.expenseDate + "T00:00:00");

      if (period === "month") {
        return (
          date.getMonth() === now.getMonth() &&
          date.getFullYear() === now.getFullYear()
        );
      }

      if (period === "week") {
        const endOfWeek = new Date(startOfWeek);
        endOfWeek.setDate(endOfWeek.getDate() + 7);

        return date >= startOfWeek && date < endOfWeek;
      }

      return date.getFullYear() === now.getFullYear();
    });

    const grouped = {};

    filtered.forEach(item => {
      const name = item.categoryName || "Others";

      if (!grouped[name]) {
        grouped[name] = {
          name,
          value: 0,
          color: item.categoryColor || null
        };
      }

      grouped[name].value += Number(item.amount || 0);

      if (!grouped[name].color && item.categoryColor) {
        grouped[name].color = item.categoryColor;
      }
    });

    return Object.values(grouped).map((item, index) => ({
      ...item,
      color: item.color || COLORS[index % COLORS.length]
    }));
  }, [expenses, period]);

  const total = data.reduce((sum, item) => sum + item.value, 0);

  return (
    <div className="panel">
      <div className="panel-heading">
        <div>
          <div className="panel-title">Expense Breakdown</div>
          <div className="panel-subtitle">Spending by category</div>
        </div>

        <select
          className="select-control"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="month">This month</option>
          <option value="week">This week</option>
          <option value="year">This year</option>
        </select>
      </div>

      {data.length === 0 ? (
        <div className="expense-empty">
          <p>No expenses recorded for this period.</p>
        </div>
      ) : (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              alignItems: "center"
            }}
          >
            <div style={{ height: 220, minWidth: 0 }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="name"
                    innerRadius={58}
                    outerRadius={88}
                    paddingAngle={4}
                    stroke="none"
                  >
                    {data.map(item => (
                      <Cell key={item.name} fill={item.color} />
                    ))}
                  </Pie>

                  <Tooltip
                    contentStyle={{
                      background: "#24243b",
                      border: "1px solid #45455c",
                      borderRadius: 10,
                      color: "#fff"
                    }}
                    formatter={value => formatMoney(value)}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>

            <div style={{ display: "grid", gap: 16 }}>
              {data.map(item => (
                <div
                  key={item.name}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 9
                  }}
                >
                  <span
                    style={{
                      width: 9,
                      height: 9,
                      borderRadius: 3,
                      background: item.color,
                      flexShrink: 0
                    }}
                  />

                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontSize: 10, color: "#aaa7bd" }}>
                      {item.name}
                    </div>

                    <div style={{
                      fontSize: 12,
                      fontWeight: 700,
                      marginTop: 3
                    }}>
                      {formatMoney(item.value)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              borderTop: "1px solid #303047",
              marginTop: 12,
              paddingTop: 12,
              display: "flex",
              justifyContent: "space-between",
              fontSize: 12
            }}
          >
            <span style={{ color: "#aaa7bd" }}>Total spending</span>
            <strong>{formatMoney(total)}</strong>
          </div>
        </>
      )}
    </div>
  );
}
