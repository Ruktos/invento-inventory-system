"use client";
import { useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard, Package, Warehouse, Users, ShoppingCart,
  Truck, MapPin, BarChart2, DollarSign, UserCircle, ChevronDown,
  Layers, GitBranch, ClipboardList, Cpu, Network
} from "lucide-react";

const mainNav = [
  { icon: LayoutDashboard, label: "Dashboard", href: "/" },
  { icon: Package, label: "Inventory", href: "/inventory" },
  { icon: Warehouse, label: "Warehouses", href: "/warehouses" },
  { icon: Users, label: "Suppliers", href: "/suppliers" },
  { icon: ShoppingCart, label: "Purchase Orders", href: "/purchase-orders" },
  { icon: Truck, label: "Shipments", href: "/shipments" },
  { icon: MapPin, label: "Tracking", href: "/tracking" },
  { icon: BarChart2, label: "Reports", href: "/reports" },
  { icon: DollarSign, label: "Cash Flow", href: "/cash-flow" },
  { icon: UserCircle, label: "Customers", href: "/customers" },
];

const productManagementChildren = [
  { icon: GitBranch, label: "Line Management", href: "/product-management/line-management" },
  { icon: ClipboardList, label: "Order Management", href: "/product-management/order-management" },
  { icon: Cpu, label: "Component Registration", href: "/product-management/component-registration" },
  { icon: Network, label: "Line Allocation", href: "/product-management/line-allocation" },
];

export default function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const isProductMgmtActive = pathname.startsWith("/product-management");
  const [pmOpen, setPmOpen] = useState(isProductMgmtActive);

  return (
    <aside className="w-56 min-h-screen bg-white flex flex-col shadow-sm">
      {/* Logo */}
      <div className="flex items-center gap-2 px-5 py-5 border-b border-gray-100">
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
          <Package size={16} className="text-white" />
        </div>
        <span className="font-bold text-gray-800 text-lg">Invento</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto">
        {mainNav.map(({ icon: Icon, label, href }) => (
          <button
            key={label}
            onClick={() => router.push(href)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              pathname === href
                ? "bg-indigo-50 text-indigo-600"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
            }`}
          >
            <Icon size={17} />
            {label}
          </button>
        ))}

        {/* Product Management Accordion */}
        <div>
          <button
            onClick={() => setPmOpen(!pmOpen)}
            className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
              isProductMgmtActive
                ? "bg-indigo-50 text-indigo-600"
                : "text-gray-500 hover:bg-gray-50 hover:text-gray-700"
            }`}
          >
            <Layers size={17} />
            <span className="flex-1 text-left">Product Mgmt</span>
            <ChevronDown
              size={14}
              className={`transition-transform duration-200 ${pmOpen ? "rotate-180" : ""}`}
            />
          </button>

          {pmOpen && (
            <div className="ml-4 mt-0.5 space-y-0.5 border-l-2 border-indigo-100 pl-3">
              {productManagementChildren.map(({ icon: Icon, label, href }) => (
                <button
                  key={label}
                  onClick={() => router.push(href)}
                  className={`w-full flex items-center gap-2.5 px-2 py-2 rounded-lg text-sm font-medium transition-colors ${
                    pathname === href
                      ? "bg-indigo-50 text-indigo-600"
                      : "text-gray-400 hover:bg-gray-50 hover:text-gray-600"
                  }`}
                >
                  <Icon size={15} />
                  {label}
                </button>
              ))}
            </div>
          )}
        </div>
      </nav>

      {/* User */}
      <div className="px-3 py-4 border-t border-gray-100">
        <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg hover:bg-gray-50">
          <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white text-xs font-bold">
            RK
          </div>
          <div className="flex-1 text-left">
            <p className="text-sm font-medium text-gray-700">Rakib Kowshar</p>
            <p className="text-xs text-gray-400">Admin</p>
          </div>
          <ChevronDown size={14} className="text-gray-400" />
        </button>
      </div>
    </aside>
  );
}
