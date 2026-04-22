"use client";
import { Pencil, MoreVertical, Filter } from "lucide-react";
import { useState } from "react";
import Pagination from "./Pagination";
import { usePagination } from "@/lib/usePagination";

const products = [
  { name: "Wireless Headphones", image: "🎧", sku: "HP-401", category: "Electronics", location: "Warehouse A", units: 1245, status: "Low Stock" },
  { name: "Women's Pleated Dress", image: "👗", sku: "HB-552", category: "Apparel", location: "Warehouse B", units: 346, status: "In Stock" },
  { name: "Leather Handbag", image: "👜", sku: "WD-218", category: "Accessories", location: "Warehouse C", units: 102, status: "Out of Stock" },
  { name: "Graphic Sweatshirt", image: "👕", sku: "SW-309", category: "Apparel", location: "Warehouse D", units: 246, status: "In Stock" },
  { name: "Kids Party Dress", image: "👘", sku: "KD-114", category: "Apparel", location: "Warehouse E", units: 708, status: "Low Stock" },
];

const statusStyle: Record<string, string> = {
  "In Stock": "text-green-600 bg-green-50 border border-green-200",
  "Low Stock": "text-orange-500 bg-orange-50 border border-orange-200",
  "Out of Stock": "text-red-500 bg-red-50 border border-red-200",
};

export default function ProductTable() {
  const [products] = useState([
    { name: "Wireless Headphones", image: "🎧", sku: "HP-401", category: "Electronics", location: "Warehouse A", units: 1245, status: "Low Stock" },
    { name: "Women's Pleated Dress", image: "👗", sku: "HB-552", category: "Apparel", location: "Warehouse B", units: 346, status: "In Stock" },
    { name: "Leather Handbag", image: "👜", sku: "WD-218", category: "Accessories", location: "Warehouse C", units: 102, status: "Out of Stock" },
    { name: "Graphic Sweatshirt", image: "👕", sku: "SW-309", category: "Apparel", location: "Warehouse D", units: 246, status: "In Stock" },
    { name: "Kids Party Dress", image: "👘", sku: "KD-114", category: "Apparel", location: "Warehouse E", units: 708, status: "Low Stock" },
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
    data: products,
    initialItemsPerPage: 5
  });
  return (
    <div className="bg-white rounded-xl shadow-sm">
      <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
        <h2 className="font-semibold text-gray-800">Product Inventory</h2>
        <div className="flex items-center gap-2">
          <button className="flex items-center gap-1.5 text-sm text-gray-600 border border-gray-200 rounded-lg px-3 py-1.5 hover:bg-gray-50">
            <Filter size={14} />
            Filter
          </button>
          <button className="text-sm text-indigo-600 border border-indigo-200 rounded-lg px-3 py-1.5 hover:bg-indigo-50">
            See All
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100">
              {["Name", "SKU", "Category", "Location", "Units", "Status", "Action"].map((h) => (
                <th key={h} className="text-left px-6 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.map((p) => (
              <tr key={p.sku} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-3">
                    <span className="text-xl">{p.image}</span>
                    <span className="font-medium text-gray-700">{p.name}</span>
                  </div>
                </td>
                <td className="px-6 py-3.5 text-gray-500">{p.sku}</td>
                <td className="px-6 py-3.5 text-gray-500">{p.category}</td>
                <td className="px-6 py-3.5 text-gray-500">{p.location}</td>
                <td className="px-6 py-3.5 text-gray-700 font-medium">{p.units}</td>
                <td className="px-6 py-3.5">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusStyle[p.status]}`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-6 py-3.5">
                  <div className="flex items-center gap-2">
                    <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600">
                      <Pencil size={14} />
                    </button>
                    <button className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400 hover:text-gray-600">
                      <MoreVertical size={14} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Pagination
        currentPage={currentPage}
        totalItems={totalItems}
        itemsPerPage={itemsPerPage}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={setItemsPerPage}
      />
    </div>
  );
}
