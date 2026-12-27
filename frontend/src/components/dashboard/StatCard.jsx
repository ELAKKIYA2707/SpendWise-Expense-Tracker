export default function StatCard({
  title,
  amount,
  note,
  icon: Icon,
  color,
  background,
  trend
}) {
  return (
    <div className="stat-card" style={{ "--glow": background }}>
      <div className="stat-top">
        <span className="stat-label">{title}</span>
        <div className="stat-icon" style={{ color, background }}>
          <Icon size={19} />
        </div>
      </div>
      <div className="stat-value">{amount}</div>
      <div className="stat-foot">
        <span className={trend === "down" ? "negative" : "positive"}>
          {note}
        </span>
        {" "}compared to last month
      </div>
    </div>
  );
}