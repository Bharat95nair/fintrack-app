import { useState, useCallback, useEffect, useRef } from "react";
import "./App.css";
import Dashboard from "./components/Dashboard";
import Transactions from "./components/Transactions";
import Insights from "./components/Insights";
import { useLocalStorage } from "./hooks/useLocalStorage";

const INITIAL_TXN = [
  {id:1,date:"2024-01-05",desc:"Grocery Store",category:"Food",amount:2800,type:"expense"},
  {id:2,date:"2024-01-08",desc:"Monthly Salary",category:"Salary",amount:75000,type:"income"},
  {id:3,date:"2024-01-10",desc:"Uber Ride",category:"Transport",amount:450,type:"expense"},
  {id:4,date:"2024-01-12",desc:"Amazon Order",category:"Shopping",amount:3200,type:"expense"},
  {id:5,date:"2024-01-15",desc:"Gym Membership",category:"Health",amount:1500,type:"expense"},
  {id:6,date:"2024-01-18",desc:"Netflix",category:"Entertainment",amount:649,type:"expense"},
  {id:7,date:"2024-01-20",desc:"Electricity Bill",category:"Utilities",amount:2100,type:"expense"},
  {id:8,date:"2024-01-22",desc:"Freelance Project",category:"Freelance",amount:18000,type:"income"},
  {id:9,date:"2024-01-25",desc:"Restaurant",category:"Food",amount:1200,type:"expense"},
  {id:10,date:"2024-01-28",desc:"Mutual Fund SIP",category:"Investment",amount:5000,type:"expense"},
  {id:11,date:"2024-02-01",desc:"Grocery Store",category:"Food",amount:3100,type:"expense"},
  {id:12,date:"2024-02-05",desc:"Metro Card",category:"Transport",amount:500,type:"expense"},
  {id:13,date:"2024-02-08",desc:"Monthly Salary",category:"Salary",amount:75000,type:"income"},
  {id:14,date:"2024-02-10",desc:"Clothing",category:"Shopping",amount:4500,type:"expense"},
  {id:15,date:"2024-02-14",desc:"Movie Tickets",category:"Entertainment",amount:800,type:"expense"},
  {id:16,date:"2024-02-16",desc:"Doctor Visit",category:"Health",amount:600,type:"expense"},
  {id:17,date:"2024-02-20",desc:"Water Bill",category:"Utilities",amount:350,type:"expense"},
  {id:18,date:"2024-02-22",desc:"Freelance Project",category:"Freelance",amount:12000,type:"income"},
  {id:19,date:"2024-02-25",desc:"Takeout",category:"Food",amount:950,type:"expense"},
  {id:20,date:"2024-02-28",desc:"Mutual Fund SIP",category:"Investment",amount:5000,type:"expense"},
  {id:21,date:"2024-03-02",desc:"Grocery Store",category:"Food",amount:2650,type:"expense"},
  {id:22,date:"2024-03-05",desc:"Cab Ride",category:"Transport",amount:380,type:"expense"},
  {id:23,date:"2024-03-08",desc:"Monthly Salary",category:"Salary",amount:75000,type:"income"},
  {id:24,date:"2024-03-12",desc:"Electronics",category:"Shopping",amount:8900,type:"expense"},
  {id:25,date:"2024-03-15",desc:"Pharmacy",category:"Health",amount:420,type:"expense"},
  {id:26,date:"2024-03-18",desc:"Spotify",category:"Entertainment",amount:119,type:"expense"},
  {id:27,date:"2024-03-20",desc:"Gas Bill",category:"Utilities",amount:1800,type:"expense"},
  {id:28,date:"2024-03-22",desc:"Bonus",category:"Salary",amount:20000,type:"income"},
  {id:29,date:"2024-03-26",desc:"Restaurant",category:"Food",amount:1600,type:"expense"},
  {id:30,date:"2024-03-30",desc:"Mutual Fund SIP",category:"Investment",amount:5000,type:"expense"},
];

const NAV = [
  { id:"dashboard", label:"Dashboard", icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg> },
  { id:"transactions", label:"Transactions", icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12H3M21 6H3M21 18H3"/></svg> },
  { id:"insights", label:"Insights", icon:<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg> },
];

function Toast({ message, color, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 2500); return () => clearTimeout(t); }, [onDone]);
  return (
    <div className="toast">
      <div className="toast-dot" style={{background:color}}/>
      {message}
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("dashboard");
  const [role, useLocalStorageRole] = useLocalStorage("ft_role", "viewer");
  const [role2, setRole] = useState(useLocalStorageRole);
  const [theme, setTheme] = useLocalStorage("ft_theme", "dark");
  const [transactions, setTransactions] = useLocalStorage("ft_txns", INITIAL_TXN);
  const [toast, setToast] = useState(null);
  const pageKey = useRef(0);

  // Sync role to localStorage manually since we need useState for reactivity
  const [storedRole, setStoredRole] = useLocalStorage("ft_role", "viewer");
  const [roleState, setRoleState] = useState(storedRole);

  const handleRoleChange = (r) => { setRoleState(r); setStoredRole(r); };

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  const showToast = useCallback((message, color="#3dd68c") => {
    setToast({ message, color, key: Date.now() });
  }, []);

  const addTransaction = useCallback((txn) => {
    setTransactions(p => [txn, ...p]);
    showToast("Transaction added");
  }, [setTransactions, showToast]);

  const deleteTransaction = useCallback((id) => {
    setTransactions(p => p.filter(t => t.id !== id));
    showToast("Transaction deleted", "#f56565");
  }, [setTransactions, showToast]);

  const editTransaction = useCallback((txn) => {
    setTransactions(p => p.map(t => t.id === txn.id ? txn : t));
    showToast("Transaction updated", "#63b3ed");
  }, [setTransactions, showToast]);

  const handleNav = (id) => { pageKey.current++; setPage(id); };

  return (
    <div className="app">
      <nav className="sidebar">
        <div className="logo">fin<span>track</span></div>

        {NAV.map(n => (
          <button key={n.id} className={`nav-btn ${page===n.id?"active":""}`} onClick={()=>handleNav(n.id)}>
            {n.icon}<span className="nav-label">{n.label}</span>
          </button>
        ))}

        <div className="nav-spacer"/>
        <div className="sidebar-footer">
          <button className="theme-toggle" onClick={()=>setTheme(t=>t==="dark"?"light":"dark")}>
            <span className="theme-toggle-label">{theme==="dark"?"Dark mode":"Light mode"}</span>
            <div className={`theme-toggle-track ${theme==="light"?"on":""}`}>
              <div className="theme-toggle-thumb"/>
            </div>
          </button>
          <div className="role-box">
            <div className="role-label">Active Role</div>
            <select className="role-select" value={roleState} onChange={e=>handleRoleChange(e.target.value)}>
              <option value="viewer">Viewer</option>
              <option value="admin">Admin</option>
            </select>
            <div className={`role-badge ${roleState}`}>{roleState==="admin"?"✦ Admin":"● Viewer"}</div>
          </div>
        </div>
      </nav>

      <main className="main" key={pageKey.current}>
        {page==="dashboard"    && <Dashboard transactions={transactions}/>}
        {page==="transactions" && <Transactions transactions={transactions} onAdd={addTransaction} onDelete={deleteTransaction} onEdit={editTransaction} role={roleState} showToast={showToast}/>}
        {page==="insights"     && <Insights transactions={transactions}/>}
      </main>

      {toast && <Toast key={toast.key} message={toast.message} color={toast.color} onDone={()=>setToast(null)}/>}
    </div>
  );
}
