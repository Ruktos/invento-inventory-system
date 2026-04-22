"use client";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

const data = [
  { name: "In Stock", value: 73, color: "#4ade80" },
  { name: "Low Stock", value: 19, color: "#f87171" },
  { name: "Out of Stock", value: 8, color: "#d1d5db" },
];

export default function InventoryAlerts() {
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <h2 className="font-semibold text-gray-800 mb-4">Inventory Alerts</h2>
      <ResponsiveContainer width="100%" height={160}>
        <PieChart>
          <Pie
            data={data}
            cx="50%"
            cy="50%"
            innerRadius={50}
            outerRadius={75}
            paddingAngle={2}
            dataKey="value"
            startAngle={90}
            endAngle={-270}
          >
            {data.map((entry, index) => (
              <Cell key={index} fill={entry.color} />
            ))}
          </Pie>
          <Tooltip formatter={(value) => `${value}%`} />
        </PieChart>
      </ResponsiveContainer>

      {/* Labels inside chart area */}
      <div className="flex justify-center gap-1 -mt-2 mb-4">
        {data.map((d) => (
          <div key={d.name} className="flex items-center gap-1 text-xs text-gray-500">
            <span className="w-2 h-2 rounded-full inline-block" style={{ backgroundColor: d.color }} />
            {d.name}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div>
          <p className="text-lg font-bold text-gray-800">2880</p>
          <p className="text-xs text-gray-400">In Stock</p>
        </div>
        <div>
          <p className="text-lg font-bold text-gray-800">510</p>
          <p className="text-xs text-gray-400">Low Stock</p>
        </div>
        <div>
          <p className="text-lg font-bold text-gray-800">374</p>
          <p className="text-xs text-gray-400">Out of Stock</p>
        </div>
      </div>
    </div>
  );
}
