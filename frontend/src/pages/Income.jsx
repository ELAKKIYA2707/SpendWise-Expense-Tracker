
import { useEffect, useMemo, useState } from "react";
import {
  Plus, Search, Trash2, X, Wallet, Receipt, Filter,
  TrendingUp, CreditCard
} from "lucide-react";
import api from "../api/axios";

const emptyForm = {
  categoryId: "",
  amount: "",
  description: "",
  incomeDate: new Date().toISOString().slice(0, 10),
  source: "Salary",
  notes: ""
};

export default function Income() {
  const [incomes, setIncomes] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [incomeRes, categoryRes] = await Promise.all([
        api.get("/incomes"),
        api.get("/categories")
      ]);

      setIncomes(incomeRes.data);
      setCategories(categoryRes.data.filter(c => c.type === "INCOME"));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load income records.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredIncomes = useMemo(() => {
    return incomes.filter(item => {
      const matchesSearch =
        item.description?.toLowerCase().includes(search.toLowerCase()) ||
        item.categoryName?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        filter === "All" || item.categoryName === filter;

      return matchesSearch && matchesCategory;
    });
  }, [incomes, search, filter]);

  const total = filteredIncomes.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const updateField = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setShowForm(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");

    const payload = {
      ...form,
      categoryId: Number(form.categoryId),
      amount: Number(form.amount)
    };

    try {
      await api.post("/incomes", payload);
      resetForm();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save income.");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this income record?")) return;

    try {
      await api.delete(`/incomes/${id}`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete income.");
    }
  };

  return (
    <div className="expenses-page income-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">INCOME MANAGEMENT</span>
          <h1>Income</h1>
          <p>Track your earnings and manage your income sources.</p>
        </div>

        <button className="primary-button" onClick={() => {
          setForm(emptyForm);
          setShowForm(true);
        }}>
          <Plus size={18} /> Add Income
        </button>
      </div>

      {error && <div className="expense-error">{error}</div>}

      <div className="expense-summary income-summary">
        <div className="expense-summary-icon">
          <TrendingUp />
        </div>
        <div>
          <span>Total shown</span>
          <h2>₹{total.toLocaleString("en-IN", {
            minimumFractionDigits: 2
          })}</h2>
          <small>{filteredIncomes.length} income records</small>
        </div>
      </div>

      <div className="expense-toolbar">
        <div className="expense-search">
          <Search size={18} />
          <input
            placeholder="Search income..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <div className="expense-filter">
          <Filter size={17} />
          <select value={filter} onChange={e => setFilter(e.target.value)}>
            <option value="All">All categories</option>
            {categories.map(c => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>
        </div>
      </div>

      {showForm && (
        <div className="expense-modal-backdrop">
          <form className="expense-form-card" onSubmit={handleSubmit}>
            <div className="expense-form-heading">
              <div>
                <span className="eyebrow">INCOME DETAILS</span>
                <h2>Add New Income</h2>
              </div>
              <button type="button" className="icon-button" onClick={resetForm}>
                <X />
              </button>
            </div>

            <div className="expense-form-grid">
              <label>
                Description
                <input
                  name="description"
                  required
                  value={form.description}
                  onChange={updateField}
                  placeholder="e.g. Monthly salary"
                />
              </label>

              <label>
                Amount (₹)
                <input
                  name="amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  required
                  value={form.amount}
                  onChange={updateField}
                  placeholder="0.00"
                />
              </label>

              <label>
                Category
                <select
                  name="categoryId"
                  required
                  value={form.categoryId}
                  onChange={updateField}
                >
                  <option value="">Select category</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>

              <label>
                Income date
                <input
                  name="incomeDate"
                  type="date"
                  required
                  value={form.incomeDate}
                  onChange={updateField}
                />
              </label>

              <label>
                Income source
                <select
                  name="source"
                  value={form.source}
                  onChange={updateField}
                >
                  <option>Salary</option>
                  <option>Freelancing</option>
                  <option>Business</option>
                  <option>Investment</option>
                  <option>Rental Income</option>
                  <option>Gift</option>
                  <option>Other</option>
                </select>
              </label>

              <label className="full-width">
                Notes (optional)
                <textarea
                  name="notes"
                  value={form.notes}
                  onChange={updateField}
                  placeholder="Add additional details..."
                />
              </label>
            </div>

            <div className="expense-form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="primary-button"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Income"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="expense-table-card">
        <div className="expense-table-heading">
          <div>
            <h2>Income History</h2>
            <p>Your recorded earnings</p>
          </div>
          <Receipt size={22} />
        </div>

        {loading ? (
          <p className="expense-empty">Loading income...</p>
        ) : filteredIncomes.length === 0 ? (
          <div className="expense-empty">
            <Wallet size={34} />
            <h3>No income records found</h3>
            <p>Add your first income record or change your search.</p>
          </div>
        ) : (
          <div className="expense-table-wrap">
            <table className="expense-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Source</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredIncomes.map(item => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.description}</strong>
                      {item.notes && <small>{item.notes}</small>}
                    </td>
                    <td>
                      <span className="expense-category">
                        {item.categoryName}
                      </span>
                    </td>
                    <td>{item.incomeDate}</td>
                    <td>
                      <span className="payment-label">
                        <CreditCard size={14} />
                        {item.source || "—"}
                      </span>
                    </td>
                    <td className="income-amount">
                      +₹{Number(item.amount).toLocaleString("en-IN", {
                        minimumFractionDigits: 2
                      })}
                    </td>
                    <td>
                      <div className="expense-actions">
                        <button
                          title="Delete"
                          onClick={() => handleDelete(item.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
