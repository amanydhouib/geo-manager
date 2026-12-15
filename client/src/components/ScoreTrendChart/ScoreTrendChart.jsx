// The visibility score week by week (Recharts line chart): the business against the leader.
// Used by VisibilityPage.
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import './ScoreTrendChart.css';

function ScoreTrendChart({ points, brandName, leaderName }) {
  return (
    <div className="score-trend-chart">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={points} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="week" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--color-text-subtle)' }} interval="preserveStartEnd" minTickGap={24} />
          <YAxis domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--color-text-subtle)' }} />
          <Tooltip
            contentStyle={{
              background: 'var(--color-surface)',
              border: '1px solid var(--color-border)',
              borderRadius: 4,
              boxShadow: "0 3px 8px rgba(0,0,0,0.2)",
              fontSize: 12,
            }}
            labelStyle={{ color: 'var(--color-text)', fontWeight: 600 }}
          />
          <Legend iconType="plainline" wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          {leaderName && <Line type="monotone" dataKey="leader" name={leaderName} stroke="var(--chart-secondary)" strokeWidth={1.5} dot={false} isAnimationActive={false} connectNulls />}
          <Line type="monotone" dataKey="brand" name={brandName} stroke="var(--chart-primary)" strokeWidth={2.5} dot={false} activeDot={{ r: 4 }} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ScoreTrendChart;
