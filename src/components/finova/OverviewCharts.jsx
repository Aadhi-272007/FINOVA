import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { useMounted } from "@/lib/useMounted";
import { formatCompactCurrency, formatCurrency } from "@/lib/format";

const EM = "#10B981";
const MINT = "#6EE7B7";
const RED = "#F43F5E";
const AMBER = "#F59E0B";
const SLATE = "#94A3B8";
const PALETTE = [EM, MINT, AMBER, RED, "#60A5FA", "#A78BFA", SLATE];

const tooltipStyle = {
  background: "#111827",
  border: "1px solid #1F293D",
  borderRadius: 12,
  fontSize: 12,
  color: "#F8FAFC",
};

function ChartShell({ height = 260, children }) {
  return <div style={{ width: "100%", height }}>{children}</div>;
}

export function CashFlowArea({ data }) {
  const mounted = useMounted();
  if (!mounted) return <ChartShell />;
  return (
    <ChartShell>
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }}>
          <defs>
            <linearGradient id="cfFill" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={EM} stopOpacity={0.45} />
              <stop offset="100%" stopColor={EM} stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="label" stroke={SLATE} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={SLATE} fontSize={12} tickLine={false} axisLine={false} width={48} tickFormatter={(v) => formatCompactCurrency(v)} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(v)} labelStyle={{ color: "#F8FAFC" }} />
          <Area type="monotone" dataKey="net" stroke={EM} strokeWidth={2.5} fill="url(#cfFill)" name="Net" />
        </AreaChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function IncomeExpenseBar({ data }) {
  const mounted = useMounted();
  if (!mounted) return <ChartShell />;
  return (
    <ChartShell>
      <ResponsiveContainer width="100%" height="100%">
        <BarChart data={data} margin={{ top: 10, right: 8, left: 0, bottom: 0 }} barGap={4}>
          <CartesianGrid strokeDasharray="3 3" stroke="rgba(148,163,184,0.12)" vertical={false} />
          <XAxis dataKey="label" stroke={SLATE} fontSize={12} tickLine={false} axisLine={false} />
          <YAxis stroke={SLATE} fontSize={12} tickLine={false} axisLine={false} width={48} tickFormatter={(v) => formatCompactCurrency(v)} />
          <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(v)} labelStyle={{ color: "#F8FAFC" }} cursor={{ fill: "rgba(148,163,184,0.08)" }} />
          <Bar dataKey="income" fill={EM} radius={[4, 4, 0, 0]} name="Income" />
          <Bar dataKey="expense" fill={RED} radius={[4, 4, 0, 0]} name="Expense" />
        </BarChart>
      </ResponsiveContainer>
    </ChartShell>
  );
}

export function CategoryDonut({ data }) {
  const mounted = useMounted();
  if (!mounted || !data?.length) return <ChartShell height={220} />;
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="flex flex-col sm:flex-row items-center gap-4">
      <ChartShell height={180}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius={48} outerRadius={70} paddingAngle={2} stroke="none">
              {data.map((d, i) => (
                <Cell key={d.name} fill={PALETTE[i % PALETTE.length]} />
              ))}
            </Pie>
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => formatCurrency(v)} labelStyle={{ color: "#F8FAFC" }} />
          </PieChart>
        </ResponsiveContainer>
      </ChartShell>
      <ul className="flex-1 w-full space-y-1.5">
        {data.map((d, i) => (
          <li key={d.name} className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full" style={{ background: PALETTE[i % PALETTE.length] }} />
              <span className="text-muted-foreground">{d.name}</span>
            </span>
            <span className="font-medium">{formatCurrency(d.value)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}