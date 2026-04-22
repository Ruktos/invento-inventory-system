interface StatCardProps {
  title: string;
  value: string | number;
  change: number;
}

export default function StatCard({ title, value, change }: StatCardProps) {
  const isPositive = change >= 0;
  return (
    <div className="bg-white rounded-xl p-5 shadow-sm">
      <p className="text-sm text-gray-500 mb-1">{title}</p>
      <div className="flex items-end justify-between">
        <p className="text-3xl font-bold text-gray-800">{value.toLocaleString()}</p>
        <span className={`text-sm font-medium ${isPositive ? "text-green-500" : "text-red-500"}`}>
          {isPositive ? "+" : ""}{change}%
        </span>
      </div>
    </div>
  );
}
