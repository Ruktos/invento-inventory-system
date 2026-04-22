"use client";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid
} from "recharts";

const data = [
  { month: "Jan", income: 4200, expense: 3100 },
  { month: "Feb", income: 3800, expense: 2900 },
  { month: "Mar", income: 5100, expense: 3800 },
  { month: "Apr", income: 4700, expense: 4200 },
  { month: "May", income: 3200, expense: 2800 },
  { month: "Jun", income: 4900, expense: 3600 },
  { month: "Jul", income: 24, expense: 3467 },
  { month: "Aug", income: 5300, expense: 3900 },
  { month: "Sep", income: 4100, expense: 3200 },
  { month: "Oct", income: 4600, expense: 3500 },
  { month: "Nov", income: 3900, expense: 2700 },
  { month: "Dec", income: 5800, expense: 4100 },
];

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white border border-gray-100 rounded-lg shadow-lg p-3 text-xs">
        <p className="font-semibold text-gray-700 mb-1">{label}</p>
        {payload.map((p: any) => (
          <p key={p.name} style={{ color: p.color }}>
            {p.name === "income" ? "● Income" : "● Expense"}: ${p.value.toLocaleString()}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function CashFlowChart() {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-gray-800">Cash Flow</h2>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-red-400 inline-block" />
            Expenses
          </div>
          <div className="flex items-center gap-1.5 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full bg-indigo-400 inline-block" />
            Income
          </div>
          <select className="text-xs border border-gray-200 rounded-lg px-2 py-1 text-gray-600 outline-none">
            <option>Monthly</option>
            <option>Weekly</option>
            <option>Yearly</option>
          </select>
        </div>
      </div>
      <ResponsiveContainer width="100%" height={220}>
        <BarChart data={data} barSize={10} barGap={2}>
          <CartesianGrid vertical={false} stroke="#f3f4f6" />
          <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 11, fill: "#9ca3af" }} />
          <YAxis hide />
          <Tooltip content={<CustomTooltip />} cursor={{ fill: "#f9fafb" }} />
          <Bar dataKey="expense" fill="#fca5a5" radius={[4, 4, 0, 0]} />
          <Bar dataKey="income" fill="#a5b4fc" radius={[4, 4, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
