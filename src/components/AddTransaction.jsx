import { useState } from "react";

const CATEGORIES = ["Food","Transport","Shopping","Health","Entertainment","Utilities","Salary","Freelance","Investment","Other"];

const CloseIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
    <path d="M18 6L6 18M6 6l12 12"/>
  </svg>
);

export default function AddTransaction({ onSave, onClose, initial }) {
  const editing = !!initial;
  const [form, setForm] = useState(initial || {
    desc:"", amount:"", type:"expense", category:"Food",
    date: new Date().toISOString().slice(0,10)
  });

  const set = (k,v) => setForm(f=>({...f,[k]:v}));

  const handleSave = () => {
    if (!form.desc.trim() || !form.amount) return;
    onSave({ ...form, amount: Number(form.amount), id: form.id || Date.now() });
    onClose();
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e=>e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title">{editing?"Edit":"Add"} Transaction</div>
          <button className="icon-btn" onClick={onClose}><CloseIcon/></button>
        </div>

        <div className="form-group">
          <label className="form-label">Description</label>
          <input className="form-input" placeholder="e.g. Grocery Store" value={form.desc} onChange={e=>set("desc",e.target.value)}/>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Amount (₹)</label>
            <input className="form-input" type="number" placeholder="0" value={form.amount} onChange={e=>set("amount",e.target.value)}/>
          </div>
          <div className="form-group">
            <label className="form-label">Date</label>
            <input className="form-input" type="date" value={form.date} onChange={e=>set("date",e.target.value)}/>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Type</label>
            <select className="form-input" value={form.type} onChange={e=>set("type",e.target.value)}>
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div className="form-group">
            <label className="form-label">Category</label>
            <select className="form-input" value={form.category} onChange={e=>set("category",e.target.value)}>
              {CATEGORIES.map(c=><option key={c}>{c}</option>)}
            </select>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave}>{editing?"Save Changes":"Add Transaction"}</button>
        </div>
      </div>
    </div>
  );
}
