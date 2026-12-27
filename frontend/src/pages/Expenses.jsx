
import { useEffect, useMemo, useState } from "react";
import {
  Plus, Search, Trash2, Pencil, X, Wallet,
  CalendarDays, CreditCard, Receipt, Filter
} from "lucide-react";
import api from "../api/axios";

const emptyForm = {
  categoryId: "",
  amount: "",
  description: "",
  expenseDate: new Date().toISOString().slice(0, 10),
  paymentMethod: "Cash",
  notes: ""
};

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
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
      const [expenseRes, categoryRes] = await Promise.all([
        api.get("/expenses"),
        api.get("/categories")
      ]);
      setExpenses(expenseRes.data);
      setCategories(categoryRes.data.filter(c => c.type === "EXPENSE"));
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load expenses. Please check your backend.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const filteredExpenses = useMemo(() => {
    return expenses.filter(item => {
      const matchesSearch =
        item.description?.toLowerCase().includes(search.toLowerCase()) ||
        item.categoryName?.toLowerCase().includes(search.toLowerCase());

      const matchesCategory =
        filter === "All" || item.categoryName === filter;

      return matchesSearch && matchesCategory;
    });
  }, [expenses, search, filter]);

  const total = filteredExpenses.reduce(
    (sum, item) => sum + Number(item.amount || 0), 0
  );

  const updateField = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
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
      if (editingId) {
        await api.put(`/expenses/${editingId}`, payload);
      } else {
        await api.post("/expenses", payload);
      }
      resetForm();
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to save expense. Please check the entered details.");
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (item) => {
    const category = categories.find(c => c.name === item.categoryName);
    setForm({
      categoryId: category?.id || "",
      amount: item.amount,
      description: item.description,
      expenseDate: item.expenseDate,
      paymentMethod: item.paymentMethod || "Cash",
      notes: item.notes || ""
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this expense?")) return;
    try {
      await api.delete(`/expenses/${id}`);
      await loadData();
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete expense.");
    }
  };

  return (
    <div className="expenses-page">
      <div className="page-heading">
        <div>
          <span className="eyebrow">TRANSACTION MANAGEMENT</span>
          <h1>Expenses</h1>
          <p>Track and manage where your money goes.</p>
        </div>
        <button className="primary-button" onClick={() => {
          setForm(emptyForm);
          setEditingId(null);
          setShowForm(true);
        }}>
          <Plus size={18} /> Add Expense
        </button>
      </div>

      {error && <div className="expense-error">{error}</div>}

      <div className="expense-summary">
        <div className="expense-summary-icon"><Wallet /></div>
        <div>
          <span>Total shown</span>
          <h2>₹{total.toLocaleString("en-IN", { minimumFractionDigits: 2 })}</h2>
          <small>{filteredExpenses.length} transactions</small>
        </div>
      </div>

      <div className="expense-toolbar">
        <div className="expense-search">
          <Search size={18} />
          <input
            placeholder="Search expenses..."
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
                <span className="eyebrow">TRANSACTION DETAILS</span>
                <h2>{editingId ? "Edit Expense" : "New Expense"}</h2>
              </div>
              <button type="button" className="icon-button" onClick={resetForm}>
                <X />
              </button>
            </div>

            <div className="expense-form-grid">
              <label>
                Description
                <input name="description" required value={form.description}
                  onChange={updateField} placeholder="e.g. Grocery shopping" />
              </label>

              <label>
                Amount (₹)
                <input name="amount" type="number" min="0.01" step="0.01"
                  required value={form.amount} onChange={updateField}
                  placeholder="0.00" />
              </label>

              <label>
                Category
                <select name="categoryId" required value={form.categoryId}
                  onChange={updateField}>
                  <option value="">Select category</option>
                  {categories.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </label>

              <label>
                Date
                <input name="expenseDate" type="date" required
                  value={form.expenseDate} onChange={updateField} />
              </label>

              <label>
                Payment method
                <select name="paymentMethod" value={form.paymentMethod}
                  onChange={updateField}>
                  <option>Cash</option>
                  <option>UPI</option>
                  <option>Credit Card</option>
                  <option>Debit Card</option>
                  <option>Net Banking</option>
                  <option>Other</option>
                </select>
              </label>

              <label className="full-width">
                Notes (optional)
                <textarea name="notes" value={form.notes}
                  onChange={updateField} placeholder="Add additional details..." />
              </label>
            </div>

            <div className="expense-form-actions">
              <button type="button" className="secondary-button" onClick={resetForm}>
                Cancel
              </button>
              <button type="submit" className="primary-button" disabled={saving}>
                {saving ? "Saving..." : editingId ? "Update Expense" : "Save Expense"}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="expense-table-card">
        <div className="expense-table-heading">
          <div>
            <h2>All Transactions</h2>
            <p>Your recorded expenses</p>
          </div>
          <Receipt size={22} />
        </div>

        {loading ? (
          <p className="expense-empty">Loading expenses...</p>
        ) : filteredExpenses.length === 0 ? (
          <div className="expense-empty">
            <Wallet size={34} />
            <h3>No expenses found</h3>
            <p>Add your first expense or change your search.</p>
          </div>
        ) : (
          <div className="expense-table-wrap">
            <table className="expense-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Payment</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredExpenses.map(item => (
                  <tr key={item.id}>
                    <td>
                      <strong>{item.description}</strong>
                      {item.notes && <small>{item.notes}</small>}
                    </td>
                    <td>
                      <span className="expense-category">
                        {item.categoryIcon || "●"} {item.categoryName}
                      </span>
                    </td>
                    <td>{item.expenseDate}</td>
                    <td><span className="payment-label">
                      <CreditCard size={14} /> {item.paymentMethod || "—"}
                    </span></td>
                    <td className="expense-amount">
                      −₹{Number(item.amount).toLocaleString("en-IN", {
                        minimumFractionDigits: 2
                      })}
                    </td>
                    <td>
                      <div className="expense-actions">
                        <button title="Edit" onClick={() => handleEdit(item)}>
                          <Pencil size={16} />
                        </button>
                        <button title="Delete" onClick={() => handleDelete(item.id)}>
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
