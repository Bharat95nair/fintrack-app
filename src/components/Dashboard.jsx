import SummaryCard from "./SummaryCard";
import { AreaChart, Area, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from "recharts";

const CAT_COLORS = {
  Food:"#fb923c",Transport:"#60a5fa",Shopping:"#c084fc",Health:"#4ade80",
  Entertainment:"#f472b6",Utilities:"#fbbf24",Salary:"#34d399",
  Freelance:"#22d3ee",Investment:"#a78bfa",Other:"#6b7280"
};
const fmt = n => "₹" + Math.abs(n).toLocaleString("en-IN");
const fmtS = n => n>=100000?"₹"+(n/100000).toFixed(1)+"L":n>=1000?"₹"+(n/1000).toFixed(0)+"K":"₹"+n;

const Tip = ({ active, payload, label }) => {
  if (!active||!payload?.length) return null;
  return (
    <div style={{background:"var(--surface2)",border:"1px solid var(--border2)",borderRadius:10,padding:"10px 14px",fontSize:12,fontFamily:"var(--mono)"}}>
      <div style={{color:"var(--muted)",marginBottom:6}}>{label}</div>
      {payload.map((p,i)=>(
        <div key={i} style={{color:p.color,display:"flex",gap:12,justifyContent:"space-between"}}>
          <span>{p.name}</span><span style={{fontWeight:700}}>{fmtS(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

export default function Dashboard({ transactions }) {
  const income  = transactions.filter(t=>t.type==="income").reduce((s,t)=>s+t.amount,0);
  const expense = transactions.filter(t=>t.type==="expense").reduce((s,t)=>s+t.amount,0);
  const balance = income - expense;
  const rate    = income>0?((balance/income)*100).toFixed(0):0;

  const monthlyMap = {};
  transactions.forEach(t=>{
    const m = new Date(t.date).toLocaleString("default",{month:"short"});
    if(!monthlyMap[m]) monthlyMap[m]={month:m,Income:0,Expenses:0};
    if(t.type==="income") monthlyMap[m].Income+=t.amount;
    else monthlyMap[m].Expenses+=t.amount;
  });
  const monthly = Object.values(monthlyMap);

  const catData = Object.entries(
    transactions.filter(t=>t.type==="expense")
      .reduce((acc,t)=>({...acc,[t.category]:(acc[t.category]||0)+t.amount}),{})
  ).map(([name,value])=>({name,value}));

  return (
    <div className="page-enter">
      <div className="page-header">
        <div className="page-header-left">
          <div className="page-title">Overview</div>
          <div className="page-sub">Your financial snapshot at a glance</div>
        </div>
      </div>

      <div className="cards">
        {[
          {title:"Total Balance",value:fmt(balance),color:"#7c6af7",sub:"Net position",up:balance>=0,cls:"stagger-1"},
          {title:"Total Income",value:fmt(income),color:"#3dd68c",sub:"All sources",up:true,cls:"stagger-2"},
          {title:"Total Expenses",value:fmt(expense),color:"#f56565",sub:"All categories",up:false,cls:"stagger-3"},
          {title:"Savings Rate",value:`${rate}%`,color:"#f6ad55",sub:"Of income",up:Number(rate)>20,cls:"stagger-4"},
        ].map(c=>(
          <SummaryCard key={c.title} title={c.title} value={c.value} color={c.color} sub={c.sub} up={c.up} className={c.cls}/>
        ))}
      </div>

      <div className="charts-row stagger-2">
        <div className="chart-box">
          <h4>Monthly Cash Flow</h4>
          <div className="chart-sub">Income vs Expenses</div>
          <ResponsiveContainer width="100%" height={240}>
            <AreaChart data={monthly} margin={{top:0,right:0,left:0,bottom:0}}>
              <defs>
                <linearGradient id="gI" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3dd68c" stopOpacity={0.25}/><stop offset="95%" stopColor="#3dd68c" stopOpacity={0}/>
                </linearGradient>
                <linearGradient id="gE" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#f56565" stopOpacity={0.25}/><stop offset="95%" stopColor="#f56565" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--border)"/>
              <XAxis dataKey="month" tick={{fill:"var(--muted)",fontSize:12,fontFamily:"var(--mono)"}} axisLine={false} tickLine={false}/>
              <YAxis tickFormatter={fmtS} tick={{fill:"var(--muted)",fontSize:11,fontFamily:"var(--mono)"}} axisLine={false} tickLine={false} width={50}/>
              <Tooltip content={<Tip/>}/>
              <Area type="monotone" dataKey="Income" stroke="#3dd68c" fill="url(#gI)" strokeWidth={2.5}/>
              <Area type="monotone" dataKey="Expenses" stroke="#f56565" fill="url(#gE)" strokeWidth={2.5}/>
            </AreaChart>
          </ResponsiveContainer>
        </div>
        <div className="chart-box">
          <h4>Spending Breakdown</h4>
          <div className="chart-sub">By category</div>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={catData} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={85}>
                {catData.map((e,i)=><Cell key={i} fill={CAT_COLORS[e.name]||"#6b7280"}/>)}
              </Pie>
              <Tooltip content={<Tip/>}/>
              <Legend iconType="circle" iconSize={8} wrapperStyle={{fontSize:11,fontFamily:"var(--mono)",color:"var(--subtle)"}}/>
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
