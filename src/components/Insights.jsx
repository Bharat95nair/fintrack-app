import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";

const CAT_COLORS = {
  Food:"#fb923c",Transport:"#60a5fa",Shopping:"#c084fc",Health:"#4ade80",
  Entertainment:"#f472b6",Utilities:"#fbbf24",Salary:"#34d399",
  Freelance:"#22d3ee",Investment:"#a78bfa",Other:"#6b7280"
};

const fmtS = n => n>=100000?"₹"+(n/100000).toFixed(1)+"L":n>=1000?"₹"+(n/1000).toFixed(0)+"K":"₹"+n;
const fmt  = n => "₹"+n.toLocaleString("en-IN");

const Tip = ({ active, payload, label }) => {
  if (!active||!payload?.length) return null;
  return (
    <div style={{background:"var(--surface2)",border:"1px solid var(--border2)",borderRadius:10,padding:"10px 14px",fontSize:12,fontFamily:"var(--mono)"}}>
      <div style={{color:"var(--muted)",marginBottom:6}}>{label}</div>
      {payload.map((p,i)=>(
        <div key={i} style={{color:p.fill,display:"flex",gap:12,justifyContent:"space-between"}}>
          <span>{p.name}</span><span style={{fontWeight:700}}>{fmtS(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

export default function Insights({ transactions }) {
  const expenses = transactions.filter(t=>t.type==="expense");
  const incomes  = transactions.filter(t=>t.type==="income");

  const catTotals = expenses.reduce((acc,t)=>({...acc,[t.category]:(acc[t.category]||0)+t.amount}),{});
  const sorted    = Object.entries(catTotals).sort((a,b)=>b[1]-a[1]);
  const maxVal    = sorted[0]?.[1]||1;
  const topCat    = sorted[0];

  const monthly = {};
  transactions.forEach(t=>{
    const m = new Date(t.date).toLocaleString("default",{month:"short"});
    if(!monthly[m]) monthly[m]={month:m,income:0,expense:0};
    if(t.type==="income") monthly[m].income+=t.amount;
    else monthly[m].expense+=t.amount;
  });
  const monthlyData = Object.values(monthly);

  const totalInc = incomes.reduce((s,t)=>s+t.amount,0);
  const totalExp = expenses.reduce((s,t)=>s+t.amount,0);
  const net      = totalInc-totalExp;
  const rate     = totalInc>0?((net/totalInc)*100).toFixed(1):0;
  const avgExp   = monthlyData.length>0?Math.round(totalExp/monthlyData.length):0;

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">Insights</div>
          <div className="page-sub">Patterns and observations from your data</div>
        </div>
      </div>

      <div className="insights-grid">
        {/* Top categories */}
        <div className="insight-card stagger-1">
          <div className="insight-card-title">
            <div className="insight-dot" style={{background:"#fb923c"}}/>
            Top Spending Categories
          </div>
          <div className="bar-wrap">
            {sorted.slice(0,6).map(([cat,val])=>(
              <div className="bar-row" key={cat}>
                <div className="bar-label">{cat}</div>
                <div className="bar-track">
                  <div className="bar-fill" style={{width:`${(val/maxVal)*100}%`,background:CAT_COLORS[cat]||"#6b7280"}}/>
                </div>
                <div className="bar-val">{fmtS(val)}</div>
              </div>
            ))}
            {sorted.length===0 && <div style={{color:"var(--muted)",fontSize:13}}>No expense data yet</div>}
          </div>
        </div>

        {/* Monthly comparison */}
        <div className="insight-card stagger-2">
          <div className="insight-card-title">
            <div className="insight-dot" style={{background:"var(--accent)"}}/>
            Monthly Comparison
          </div>
          {monthlyData.length===0 && <div style={{color:"var(--muted)",fontSize:13}}>No data yet</div>}
          {monthlyData.map(d=>(
            <div className="insight-row" key={d.month}>
              <div>
                <div style={{fontSize:14,fontWeight:700,color:"var(--text)"}}>{d.month} 2024</div>
                <div style={{fontSize:11,color:"var(--muted)",fontFamily:"var(--mono)",marginTop:2}}>
                  Inc {fmtS(d.income)} · Exp {fmtS(d.expense)}
                </div>
              </div>
              <div className="insight-val" style={{color:d.income>=d.expense?"var(--green)":"var(--red)"}}>
                {d.income>=d.expense?"+":""}{fmtS(d.income-d.expense)}
              </div>
            </div>
          ))}
        </div>

        {/* Key observations */}
        <div className="insight-card stagger-3">
          <div className="insight-card-title">
            <div className="insight-dot" style={{background:"var(--green)"}}/>
            Key Observations
          </div>
          {[
            {key:"Highest spending category", val:topCat?`${topCat[0]} (${fmtS(topCat[1])})` :"—", color:"#fb923c"},
            {key:"Total income",              val:fmt(totalInc),                                 color:"var(--green)"},
            {key:"Total expenses",            val:fmt(totalExp),                                 color:"var(--red)"},
            {key:"Net savings",               val:fmt(net),                 color:net>=0?"var(--green)":"var(--red)"},
            {key:"Savings rate",              val:`${rate}%`,                                    color:"var(--accent)"},
            {key:"Avg monthly expense",       val:fmtS(avgExp),                                  color:"var(--amber)"},
          ].map(o=>(
            <div className="insight-row" key={o.key}>
              <div className="insight-key">{o.key}</div>
              <div className="insight-val" style={{color:o.color}}>{o.val}</div>
            </div>
          ))}
        </div>

        {/* Bar chart */}
        <div className="insight-card stagger-4">
          <div className="insight-card-title">
            <div className="insight-dot" style={{background:"var(--blue)"}}/>
            Monthly Income vs Expenses
          </div>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={monthlyData} barGap={4}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false}/>
              <XAxis dataKey="month" tick={{fill:"var(--muted)",fontSize:11,fontFamily:"var(--mono)"}} axisLine={false} tickLine={false}/>
              <YAxis tickFormatter={fmtS} tick={{fill:"var(--muted)",fontSize:10,fontFamily:"var(--mono)"}} axisLine={false} tickLine={false} width={44}/>
              <Tooltip content={<Tip/>}/>
              <Bar dataKey="income" name="Income" fill="#3dd68c" radius={[5,5,0,0]}/>
              <Bar dataKey="expense" name="Expenses" fill="#f56565" radius={[5,5,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
