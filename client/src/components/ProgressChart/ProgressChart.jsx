import { ResponsiveContainer, ComposedChart, Bar, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from 'recharts';
import './ProgressChart.css';

// Tasks done per week (grey bars) under the visibility score (accent line, 0-100).
function ProgressChart({ weeks }) {
  return (
    <div className="progress-chart">
      <ResponsiveContainer width="100%" height="100%">
        <ComposedChart data={weeks} margin={{ top: 8, right: 0, bottom: 0, left: -20 }}>
          <CartesianGrid stroke="var(--chart-grid)" vertical={false} />
          <XAxis dataKey="week" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--color-text-subtle)' }} interval="preserveStartEnd" minTickGap={24} />
          <YAxis yAxisId="score" domain={[0, 100]} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--color-text-subtle)' }} />
          <YAxis yAxisId="tasks" orientation="right" allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'var(--color-text-subtle)' }} width={28} />
          <Tooltip
            contentStyle={{ background: 'var(--color-surface)', border: '1px solid var(--color-border)', borderRadius: 4, fontSize: 12 }}
            labelStyle={{ color: 'var(--color-text)', fontWeight: 600 }}
          />
          <Legend iconSize={10} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
          <Bar yAxisId="tasks" dataKey="done" name="Tasks done" fill="var(--chart-secondary)" radius={[2, 2, 0, 0]} isAnimationActive={false} />
          <Line yAxisId="score" type="monotone" dataKey="visibility" name="Visibility /100" stroke="var(--chart-primary)" strokeWidth={2.5} dot={{ r: 3 }} connectNulls isAnimationActive={false} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ProgressChart;
