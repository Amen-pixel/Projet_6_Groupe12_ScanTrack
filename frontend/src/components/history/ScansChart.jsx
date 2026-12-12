import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

export default function ScansChart({ byDay, byZone }) {
  return (
    <div className="hist-charts">
      <div className="hist-chart">
        <h3>Scans par jour</h3>
        {byDay.length === 0 ? (
          <p className="hist-empty">Pas de données.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <LineChart data={byDay}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" tickFormatter={(d) => d.slice(5)} interval="preserveStartEnd" minTickGap={24} />
              <YAxis allowDecimals={false} domain={[0, 'dataMax + 1']} />
              <Tooltip labelFormatter={(d) => `Le ${d}`} formatter={(v) => [v, "Scans"]} />
              <Line type="monotone" dataKey="count" stroke="#F97316" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="hist-chart">
        <h3>Scans par pays</h3>
        {byZone.length === 0 ? (
          <p className="hist-empty">Pas de données.</p>
        ) : (
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={byZone}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="country" />
              <YAxis allowDecimals={false} />
              <Tooltip formatter={(v) => [v, "Scans"]} />
              <Bar dataKey="count" fill="#F97316" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>
    </div>
  );
}