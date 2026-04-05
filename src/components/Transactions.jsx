import { useState, useMemo, useRef, useEffect } from "react";
import AddTransaction from "./AddTransaction";

const CAT_COLORS = {
  Food:"#fb923c",Transport:"#60a5fa",Shopping:"#c084fc",Health:"#4ade80",
  Entertainment:"#f472b6",Utilities:"#fbbf24",Salary:"#34d399",
  Freelance:"#22d3ee",Investment:"#a78bfa",Other:"#6b7280"
};
const CATEGORIES = ["All","Food","Transport","Shopping","Health","Entertainment","Utilities","Salary","Freelance","Investment","Other"];

// ── ICONS ──
const SearchIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.35-4.35"/></svg>;
const TrashIcon   = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M3 6h18M8 6V4h8v2M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6"/></svg>;
const EditIcon    = () => <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M11 4H4a2 2 0 00-2 2v14a2 2 0 002 2h14a2 2 0 002-2v-7M18.5 2.5a2.121 2.121 0 013 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>;
const PlusIcon    = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><path d="M12 5v14M5 12h14"/></svg>;
const ExportIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/></svg>;
const FilterIcon  = () => <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round"><path d="M22 3H2l8 9.46V19l4 2v-7.54L22 3z"/></svg>;

// ── EXPORT ──
function exportCSV(data) {
  const headers = ["Date","Description","Category","Type","Amount"];
  const rows = data.map(t=>[t.date,`"${t.desc}"`,t.category,t.type,t.amount]);
  const csv = [headers,...rows].map(r=>r.join(",")).join("\n");
  const blob = new Blob([csv],{type:"text/csv"});
  const url  = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="fintrack-export.csv"; a.click();
  URL.revokeObjectURL(url);
}
function exportJSON(data) {
  const blob = new Blob([JSON.stringify(data,null,2)],{type:"application/json"});
  const url  = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href=url; a.download="fintrack-export.json"; a.click();
  URL.revokeObjectURL(url);
}

// ── GROUP BY ──
function groupTransactions(txns, groupBy) {
  if (groupBy === "none") return [{ label:null, items:txns }];
  const map = {};
  txns.forEach(t=>{
    let key;
    if (groupBy==="month")    key = new Date(t.date).toLocaleString("default",{month:"long",year:"numeric"});
    else if(groupBy==="category") key = t.category;
    else if(groupBy==="type") key = t.type==="income"?"Income":"Expense";
    else key = "All";
    if(!map[key]) map[key]=[];
    map[key].push(t);
  });
  return Object.entries(map).map(([label,items])=>({label,items}));
}

export default function Transactions({ transactions, onAdd, onDelete, onEdit, role, showToast }) {
  const [search,    setSearch]    = useState("");
  const [catFilter, setCatFilter] = useState("All");
  const [typeFilter,setTypeFilter]= useState("All");
  const [sortKey,   setSortKey]   = useState("date");
  const [sortDir,   setSortDir]   = useState("desc");
  const [groupBy,   setGroupBy]   = useState("none");
  const [dateFrom,  setDateFrom]  = useState("");
  const [dateTo,    setDateTo]    = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editTxn,   setEditTxn]   = useState(null);
  const [showExport,setShowExport]= useState(false);
  const [showFilters,setShowFilters] = useState(false);
  const exportRef = useRef(null);

  // Close export dropdown on outside click
  useEffect(()=>{
    const handler = e => { if(exportRef.current && !exportRef.current.contains(e.target)) setShowExport(false); };
    document.addEventListener("mousedown", handler);
    return ()=>document.removeEventListener("mousedown", handler);
  },[]);

  const filtered = useMemo(()=>{
    return transactions
      .filter(t=>{
        const q = search.toLowerCase();
        const matchSearch = t.desc.toLowerCase().includes(q) || t.category.toLowerCase().includes(q);
        const matchCat    = catFilter==="All" || t.category===catFilter;
        const matchType   = typeFilter==="All" || t.type===typeFilter;
        const matchFrom   = !dateFrom || t.date >= dateFrom;
        const matchTo     = !dateTo   || t.date <= dateTo;
        return matchSearch && matchCat && matchType && matchFrom && matchTo;
      })
      .sort((a,b)=>{
        let va = sortKey==="amount" ? +a.amount : a[sortKey];
        let vb = sortKey==="amount" ? +b.amount : b[sortKey];
        if(va<vb) return sortDir==="asc"?-1:1;
        if(va>vb) return sortDir==="asc"?1:-1;
        return 0;
      });
  },[transactions,search,catFilter,typeFilter,sortKey,sortDir,dateFrom,dateTo]);

  const groups = useMemo(()=>groupTransactions(filtered,groupBy),[filtered,groupBy]);

  const clearFilters = () => {
    setSearch(""); setCatFilter("All"); setTypeFilter("All");
    setDateFrom(""); setDateTo(""); setSortKey("date"); setSortDir("desc");
  };

  const hasFilters = search||catFilter!=="All"||typeFilter!=="All"||dateFrom||dateTo;

  const handleDelete = (id) => { onDelete(id); };
  const handleEdit   = (t)  => { setEditTxn(t); };
  const handleSave   = (t)  => { if(editTxn) onEdit(t); else onAdd(t); setEditTxn(null); setShowModal(false); };

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">Transactions</div>
          <div className="page-sub">{transactions.length} total · {filtered.length} shown</div>
        </div>
        <div className="page-header-actions">
          {/* Export */}
          <div className="export-wrap" ref={exportRef}>
            <button className="btn btn-ghost btn-sm" onClick={()=>setShowExport(s=>!s)}>
              <ExportIcon/> Export
            </button>
            {showExport && (
              <div className="export-menu">
                <button className="export-item" onClick={()=>{exportCSV(filtered);setShowExport(false);showToast("Exported as CSV","#3dd68c");}}>
                  <ExportIcon/> Export CSV
                </button>
                <button className="export-item" onClick={()=>{exportJSON(filtered);setShowExport(false);showToast("Exported as JSON","#63b3ed");}}>
                  <ExportIcon/> Export JSON
                </button>
              </div>
            )}
          </div>
          {/* Advanced filters toggle */}
          <button className={`btn btn-sm ${showFilters?"btn-primary":"btn-ghost"}`} onClick={()=>setShowFilters(s=>!s)}>
            <FilterIcon/> Filters {hasFilters?"·":""}
          </button>
          {role==="admin" && (
            <button className="btn btn-primary btn-sm" onClick={()=>setShowModal(true)}>
              <PlusIcon/> Add
            </button>
          )}
        </div>
      </div>

      {/* ── TOOLBAR ── */}
      <div className="txn-toolbar">
        <div className="search-wrap">
          <span className="search-icon"><SearchIcon/></span>
          <input className="search-input" placeholder="Search by description or category..." value={search} onChange={e=>setSearch(e.target.value)}/>
        </div>
        <select className="filter-select" value={`${sortKey}-${sortDir}`} onChange={e=>{const[k,d]=e.target.value.split("-");setSortKey(k);setSortDir(d);}}>
          <option value="date-desc">Newest first</option>
          <option value="date-asc">Oldest first</option>
          <option value="amount-desc">Highest amount</option>
          <option value="amount-asc">Lowest amount</option>
          <option value="desc-asc">A → Z</option>
        </select>
        <select className="filter-select" value={groupBy} onChange={e=>setGroupBy(e.target.value)}>
          <option value="none">No grouping</option>
          <option value="month">Group by month</option>
          <option value="category">Group by category</option>
          <option value="type">Group by type</option>
        </select>
      </div>

      {/* ── ADVANCED FILTERS ── */}
      {showFilters && (
        <div className="txn-toolbar stagger-1" style={{background:"var(--surface)",border:"1px solid var(--border)",borderRadius:"var(--radius-sm)",padding:"14px 16px",marginBottom:16}}>
          <select className="filter-select" value={catFilter} onChange={e=>setCatFilter(e.target.value)}>
            {CATEGORIES.map(c=><option key={c}>{c}</option>)}
          </select>
          <select className="filter-select" value={typeFilter} onChange={e=>setTypeFilter(e.target.value)}>
            <option value="All">All types</option>
            <option value="income">Income only</option>
            <option value="expense">Expense only</option>
          </select>
          <input className="date-input" type="date" value={dateFrom} onChange={e=>setDateFrom(e.target.value)} title="From date"/>
          <span style={{color:"var(--muted)",fontSize:13,alignSelf:"center"}}>→</span>
          <input className="date-input" type="date" value={dateTo} onChange={e=>setDateTo(e.target.value)} title="To date"/>
          {hasFilters && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear all</button>
          )}
        </div>
      )}

      {/* ── LIST ── */}
      {filtered.length===0 ? (
        <div className="empty">
          <div className="empty-icon">◎</div>
          <div className="empty-text">No transactions match your filters</div>
          {hasFilters && <button className="btn btn-ghost btn-sm" style={{margin:"16px auto 0",display:"flex"}} onClick={clearFilters}>Clear filters</button>}
        </div>
      ) : (
        <div className="txn-list">
          {groups.map(({ label, items }) => (
            <div key={label||"all"}>
              {label && (
                <div className="group-header">
                  <div className="group-label">{label}</div>
                  <div className="group-line"/>
                  <div className="group-count">{items.length}</div>
                </div>
              )}
              {items.map(t => {
                const color = CAT_COLORS[t.category]||"#6b7280";
                return (
                  <div className="txn-card" key={t.id}>
                    <div className="txn-left">
                      <div className="txn-desc">{t.desc}</div>
                      <div className="txn-meta">
                        <span>{t.date}</span>
                        <span>·</span>
                        <span className="cat-pill" style={{background:`${color}18`,color,border:`1px solid ${color}28`}}>
                          {t.category}
                        </span>
                      </div>
                    </div>
                    <div className="txn-right">
                      <span className={`txn-amount ${t.type}`}>
                        {t.type==="income"?"+":"−"}₹{t.amount.toLocaleString("en-IN")}
                      </span>
                      {role==="admin" && (<>
                        <button className="icon-btn edit" onClick={()=>handleEdit(t)} title="Edit"><EditIcon/></button>
                        <button className="icon-btn" onClick={()=>handleDelete(t.id)} title="Delete"><TrashIcon/></button>
                      </>)}
                    </div>
                  </div>
                );
              })}
            </div>
          ))}
        </div>
      )}

      {(showModal || editTxn) && (
        <AddTransaction
          initial={editTxn || null}
          onSave={handleSave}
          onClose={()=>{setShowModal(false);setEditTxn(null);}}
        />
      )}
    </div>
  );
}
