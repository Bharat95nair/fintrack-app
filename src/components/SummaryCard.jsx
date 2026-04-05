export default function SummaryCard({ title, value, sub, color, up, className="" }) {
  return (
    <div className={`card ${className}`}>
      <div className="card-accent-bar" style={{background:color}}/>
      <div className="card-label">{title}</div>
      <div className="card-value" style={{color}}>{value}</div>
      {sub && (
        <div className={`card-change ${up?"up":"down"}`}>
          {up?"▲":"▼"} {sub}
        </div>
      )}
    </div>
  );
}
