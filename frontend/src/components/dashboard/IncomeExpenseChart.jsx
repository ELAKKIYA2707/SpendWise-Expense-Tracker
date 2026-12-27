
import { useMemo, useState } from "react";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend
} from "recharts";

const formatMoney = (value) =>
  `₹${Number(value || 0).toLocaleString("en-IN")}`;

export default function IncomeExpenseChart({ expenses = [], incomes = [] }) {
  const [period, setPeriod] = useState("6");

  const data = useMemo(() => {
    const months = Number(period);
    const now = new Date();

    return Array.from({ length: months }, (_, index) => {
      const date = new Date(
        now.getFullYear(),
        now.getMonth() - (months - 1 - index),
        1
      );

      const year = date.getFullYear();
      const month = date.getMonth();

      const monthExpenses = expenses
        .filter(item => {
          if (!item.expenseDate) return false;
          const d = new Date(item.expenseDate + "T00:00:00");
          return d.getFullYear() === year && d.getMonth() === month;
        })
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

      const monthIncome = incomes
        .filter(item => {
          if (!item.incomeDate) return false;
          const d = new Date(item.incomeDate + "T00:00:00");
          return d.getFullYear() === year && d.getMonth() === month;
        })
        .reduce((sum, item) => sum + Number(item.amount || 0), 0);

      return {
        month: date.toLocaleString("en-IN", { month: "short" }),
        income: monthIncome,
        expenses: monthExpenses
      };
    });
  }, [expenses, incomes, period]);

  return (
    <div className="panel">
      <div className="panel-heading">
        <div>
          <div className="panel-title">Financial Overview</div>
          <div className="panel-subtitle">Income vs expenses</div>
        </div>

        <select
          className="select-control"
          value={period}
          onChange={(e) => setPeriod(e.target.value)}
        >
          <option value="6">Last 6 months</option>
          <option value="12">Last 12 months</option>
        </select>
      </div>

      <div className="chart-area">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={7}>
            <CartesianGrid
              stroke="#303047"
              strokeDasharray="3 5"
              vertical={false}
            />

            <XAxis
              dataKey="month"
              tick={{ fill: "#9292aa", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
            />

            <YAxis
              tick={{ fill: "#9292aa", fontSize: 9 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(value) =>
                value >= 1000
                  ? `₹${(value / 1000).toFixed(0)}k`
                  : `₹${value}`
              }
            />

            <Tooltip
              contentStyle={{
                background: "#24243b",
                border: "1px solid #45455c",
                borderRadius: 10,
                color: "#fff"
              }}
              formatter={(value) => formatMoney(value)}
            />

            <Legend wrapperStyle={{ fontSize: 10, color: "#aaa7bd" }} />

            <Bar
              dataKey="income"
              name="Income"
              fill="#43d9a3"
              radius={[5, 5, 0, 0]}
            />

            <Bar
              dataKey="expenses"
              name="Expenses"
              fill="#9b7af5"
              radius={[5, 5, 0, 0]}
            />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
