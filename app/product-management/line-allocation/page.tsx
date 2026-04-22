"use client";
import { Network, Plus } from "lucide-react";
import { useState } from "react";
import Pagination from "@/components/Pagination";
import { usePagination } from "@/lib/usePagination";

const allocations = [
  { line: "Line A", product: "Wireless Headphones", order: "ORD-1001", startDate: "2026-04-22", endDate: "2026-04-28", capacity: 500, allocated: 500, progress: 60 },
  { line: "Line A", product: "Graphic Sweatshirt", order: "ORD-1004", startDate: "2026-04-20", endDate: "2026-04-25", capacity: 500, allocated: 300, progress: 100 },
  { line: "Line B", product: "Women's Pleated Dress", order: "ORD-1002", startDate: "2026-04-26", endDate: "2026-04-30", capacity: 300, allocated: 200, progress: 0 },
  { line: "Line C", product: "Leather Handbag", order: "ORD-1003", startDate: "2026-04-28", endDate: "2026-05-02", capacity: 450, allocated: 150, progress: 0 },
  { line: "Line E", product: "Kids Party Dress", order: "ORD-1005", startDate: "2026-04-29", endDate: "2026-05-05", capacity: 350, allocated: 400, progress: 35 },
];

function ProgressBar({ value }: { value: number }) {
  const color = value === 100 ? "bg-green-500" : value > 0 ? "bg-indigo-500" : "bg-gray-200";
  return (
    <div className="flex items-center gap-2">
      <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${value}%` }} />
      </div>
      <span className="text-xs text-gray-500 w-8 text-right">{value}%</span>
    </div>
  );
}

export default function LineAllocation() {
  const [allocations] = useState([
    { line: "Line A", product: "Wireless Headphones", order: "ORD-1001", startDate: "2026-04-22", endDate: "2026-04-28", capacity: 500, allocated: 500, progress: 60 },
    { line: "Line A", product: "Graphic Sweatshirt", order: "ORD-1004", startDate: "2026-04-20", endDate: "2026-04-25", capacity: 500, allocated: 300, progress: 100 },
    { line: "Line B", product: "Women's Pleated Dress", order: "ORD-1002", startDate: "2026-04-26", endDate: "2026-04-30", capacity: 300, allocated: 200, progress: 0 },
    { line: "Line C", product: "Leather Handbag", order: "ORD-1003", startDate: "2026-04-28", endDate: "2026-05-02", capacity: 450, allocated: 150, progress: 0 },
    { line: "Line E", product: "Kids Party Dress", order: "ORD-1005", startDate: "2026-04-29", endDate: "2026-05-05", capacity: 350, allocated: 400, progress: 35 },
  ]);

  // Pagination
  const {
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    totalItems,
    paginatedData
  } = usePagination({
    data: allocations
  });
  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
            <Network size={18} className="text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Line Allocation</h1>
            <p className="text-sm text-gray-400">Allocate orders to production lines</p>
          </div>
        </div>
        <button className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-indigo-700 transition">
          <Plus size={15} />
          New Allocation
        </button>
      </div>

      {/* Line Utilization Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {["Line A", "Line B", "Line C", "Line E"].map((line, i) => {
          const util = [100, 67, 33, 114][i];
          const color = util > 100 ? "text-red-600" : util > 80 ? "text-orange-500" : "text-green-600";
          return (
            <div key={line} className="bg-white rounded-xl p-4 shadow-sm">
              <p className="text-sm text-gray-500">{line}</p>
              <p className={`text-2xl font-bold mt-1 ${color}`}>{util}%</p>
              <p className="text-xs text-gray-400 mt-0.5">Utilization</p>
            </div>
          );
        })}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {["Line", "Product", "Order", "Start", "End", "Capacity", "Allocated", "Progress"].map((h) => (
                <th key={h} className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((a, i) => (
              <tr key={i} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4 font-medium text-gray-700">{a.line}</td>
                <td className="px-6 py-4 text-gray-600">{a.product}</td>
                <td className="px-6 py-4 text-gray-500 font-mono text-xs">{a.order}</td>
                <td className="px-6 py-4 text-gray-500 text-xs">{a.startDate}</td>
                <td className="px-6 py-4 text-gray-500 text-xs">{a.endDate}</td>
                <td className="px-6 py-4 text-gray-700">{a.capacity}</td>
                <td className="px-6 py-4 text-gray-700">{a.allocated}</td>
                <td className="px-6 py-4 w-40">
                  <ProgressBar value={a.progress} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>
    </div>
  );
}
