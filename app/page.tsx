import Sidebar from "@/components/Sidebar";
import Topbar from "@/components/Topbar";
import StatCard from "@/components/StatCard";
import CashFlowChart from "@/components/CashFlowChart";
import InventoryAlerts from "@/components/InventoryAlerts";
import ProductTable from "@/components/ProductTable";

const stats = [
  { title: "Total Products", value: 13284, change: 8.4 },
  { title: "In Stock", value: 1102, change: 3.2 },
  { title: "Low Stock", value: 2496, change: -2.8 },
  { title: "Out of Stock", value: 345, change: -1.6 },
];

export default function Dashboard() {
  return (
    <div className="flex min-h-screen bg-gray-100">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        <Topbar />
        <main className="flex-1 p-6 space-y-5">
          {/* Stat Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((s) => (
              <StatCard key={s.title} {...s} />
            ))}
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2">
              <CashFlowChart />
            </div>
            <div>
              <InventoryAlerts />
            </div>
          </div>

          {/* Product Table */}
          <ProductTable />
        </main>
      </div>
    </div>
  );
}
