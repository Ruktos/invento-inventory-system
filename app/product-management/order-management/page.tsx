"use client";
import { useState, useMemo, useEffect } from "react";
import { ClipboardList, Plus, X, Pencil, Trash2, Search } from "lucide-react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import ActionMenu from "@/components/ActionMenu";
import Pagination from "@/components/Pagination";
import { usePagination } from "@/lib/usePagination";

// ─── Types ────────────────────────────────────────────────────────────────────

type OrderStatus = "In Progress" | "Completed";

interface Order {
  id: string;
  buyer: string;
  aoNumber: string;
  style: string;
  color: string;
  orderQty: number;
  hourlyTarget: number;
  exFtyDate: string;
  status: OrderStatus;
}

// ─── Constants ────────────────────────────────────────────────────────────────

const initialOrders: Order[] = [
  { id: "ORD-1001", buyer: "MKS",  aoNumber: "MKS-0001", style: "Large Tote",    color: "Black",  orderQty: 500,  hourlyTarget: 35, exFtyDate: "2026-04-28", status: "In Progress" },
  { id: "ORD-1002", buyer: "H&M",  aoNumber: "HM-0042",  style: "Mini Crossbody",color: "Tan",    orderQty: 1200, hourlyTarget: 42, exFtyDate: "2026-04-30", status: "In Progress" },
  { id: "ORD-1003", buyer: "ZARA", aoNumber: "ZR-0018",  style: "Bucket Bag",    color: "Brown",  orderQty: 750,  hourlyTarget: 30, exFtyDate: "2026-05-05", status: "Completed"   },
  { id: "ORD-1004", buyer: "MKS",  aoNumber: "MKS-0002", style: "Shoulder Bag",  color: "Navy",   orderQty: 300,  hourlyTarget: 28, exFtyDate: "2026-05-10", status: "In Progress" },
  { id: "ORD-1005", buyer: "H&M",  aoNumber: "HM-0043",  style: "Tote Bag",      color: "Beige",  orderQty: 800,  hourlyTarget: 38, exFtyDate: "2026-05-15", status: "Completed"   },
  { id: "ORD-1006", buyer: "ZARA", aoNumber: "ZR-0019",  style: "Clutch Bag",    color: "Red",    orderQty: 400,  hourlyTarget: 25, exFtyDate: "2026-05-20", status: "In Progress" },
];

const statusStyle: Record<OrderStatus, string> = {
  "In Progress": "text-blue-600 bg-blue-50 border border-blue-200",
  "Completed":   "text-green-600 bg-green-50 border border-green-200",
};

const BUYER_COLORS = ["#6366f1","#f59e0b","#10b981","#ef4444","#8b5cf6","#06b6d4","#f97316"];
const STYLE_COLORS = ["#6366f1","#f59e0b","#10b981","#ef4444","#8b5cf6","#06b6d4","#f97316","#ec4899"];

function genId(orders: Order[]) {
  return `ORD-${String(orders.length + 1001).padStart(4, "0")}`;
}

// ─── Custom Tooltip ───────────────────────────────────────────────────────────

function CustomTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const d = payload[0];
  return (
    <div className="bg-white border border-gray-100 rounded-xl shadow-lg px-3 py-2 text-xs">
      <p className="font-semibold text-gray-700">{d.name}</p>
      <p className="text-gray-500">{d.value.toLocaleString()} pcs <span className="text-indigo-500 font-medium">({d.payload.pct}%)</span></p>
    </div>
  );
}

// ─── Buyer Detail Modal ───────────────────────────────────────────────────────

function BuyerDetailModal({ buyer, orders, color, onClose }: {
  buyer: string;
  orders: Order[];
  color: string;
  onClose: () => void;
}) {
  const inProgressOrders = orders.filter(o => o.status === "In Progress");
  const total = inProgressOrders.reduce((s, o) => s + o.orderQty, 0);

  const styleData = useMemo(() => {
    const map: Record<string, number> = {};
    inProgressOrders.forEach(o => { map[o.style] = (map[o.style] ?? 0) + o.orderQty; });
    return Object.entries(map).map(([name, value]) => ({
      name, value, pct: total > 0 ? Math.round((value / total) * 100) : 0,
    }));
  }, [inProgressOrders, total]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">
        {/* Header */}
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-3">
            <div className="w-1 h-8 rounded-full" style={{ backgroundColor: color }} />
            <div>
              <h2 className="font-bold text-gray-800">{buyer}</h2>
              <p className="text-xs text-gray-400">In Progress — Style Breakdown</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
            <X size={16} />
          </button>
        </div>

        {styleData.length === 0 ? (
          <p className="text-center text-sm text-gray-400 py-8">No in-progress orders for this buyer.</p>
        ) : (
          <div className="flex items-center gap-6">
            {/* Donut */}
            <div className="w-44 h-44 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={styleData} cx="50%" cy="50%"
                    innerRadius={45} outerRadius={70}
                    paddingAngle={2} dataKey="value">
                    {styleData.map((_, i) => (
                      <Cell key={i} fill={STYLE_COLORS[i % STYLE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<CustomTooltip />} />
                </PieChart>
              </ResponsiveContainer>
            </div>

            {/* Legend with progress bars */}
            <div className="flex-1 flex flex-col gap-3">
              {styleData.map((d, i) => (
                <div key={d.name}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: STYLE_COLORS[i % STYLE_COLORS.length] }} />
                      <span className="text-xs font-semibold text-gray-700">{d.name}</span>
                    </div>
                    <span className="text-xs font-bold text-gray-600">{d.pct}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${d.pct}%`, backgroundColor: STYLE_COLORS[i % STYLE_COLORS.length] }} />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-0.5">{d.value.toLocaleString()} pcs</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="mt-5 pt-4 border-t border-gray-100 flex justify-between text-xs text-gray-400">
          <span>Total In Progress Qty: <span className="font-semibold text-gray-700">{total.toLocaleString()} pcs</span></span>
          <span>{inProgressOrders.length} order{inProgressOrders.length !== 1 ? "s" : ""}</span>
        </div>
      </div>
    </div>
  );
}

// ─── Buyer Summary Card ───────────────────────────────────────────────────────

function BuyerCard({ buyer, orders, color, onClick }: { buyer: string; orders: Order[]; color: string; onClick: () => void }) {
  const inProgress = orders.filter(o => o.status === "In Progress").length;
  const totalQty   = orders.reduce((s, o) => s + o.orderQty, 0);

  return (
    <button onClick={onClick} className="bg-white rounded-2xl shadow-sm p-4 border-l-4 flex flex-col gap-1 text-left
      hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 cursor-pointer w-full"
      style={{ borderLeftColor: color }}>
      <div className="flex items-center justify-between">
        <p className="font-bold text-gray-800 text-sm">{buyer}</p>
        <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full text-blue-600 bg-blue-50 border border-blue-100">
          {inProgress} In Progress
        </span>
      </div>
      <p className="text-2xl font-bold text-gray-800">{totalQty.toLocaleString()}</p>
      <p className="text-xs text-gray-400">Total Order Qty</p>
    </button>
  );
}

// ─── Charts Section ───────────────────────────────────────────────────────────

function ChartsSection({ orders }: { orders: Order[] }) {
  const [detailBuyer, setDetailBuyer] = useState<string | null>(null);

  // Buyer groups
  const buyerGroups = useMemo(() =>
    Array.from(new Set(orders.map(o => o.buyer))).map((b, i) => ({
      buyer: b,
      orders: orders.filter(o => o.buyer === b),
      color: BUYER_COLORS[i % BUYER_COLORS.length],
    })),
  [orders]);

  // Buyers that have at least one In Progress order
  const activeBuyers = useMemo(() =>
    buyerGroups.filter(g => g.orders.some(o => o.status === "In Progress")),
  [buyerGroups]);

  const singleActive = activeBuyers.length === 1 ? activeBuyers[0] : null;

  // ── Multi-buyer: pie by buyer qty ──
  const buyerData = useMemo(() => {
    const total = orders.reduce((s, o) => s + o.orderQty, 0);
    const map: Record<string, number> = {};
    orders.forEach(o => { map[o.buyer] = (map[o.buyer] ?? 0) + o.orderQty; });
    return Object.entries(map).map(([name, value]) => ({
      name, value, pct: total > 0 ? Math.round((value / total) * 100) : 0,
    }));
  }, [orders]);

  // ── Single-buyer: pie by style qty (in progress only) ──
  const styleData = useMemo(() => {
    if (!singleActive) return [];
    const inProg = singleActive.orders.filter(o => o.status === "In Progress");
    const total = inProg.reduce((s, o) => s + o.orderQty, 0);
    const map: Record<string, number> = {};
    inProg.forEach(o => { map[o.style] = (map[o.style] ?? 0) + o.orderQty; });
    return Object.entries(map).map(([name, value]) => ({
      name, value, pct: total > 0 ? Math.round((value / total) * 100) : 0,
    }));
  }, [singleActive]);

  // ── Single-buyer: style cards ──
  const styleCards = useMemo(() => {
    if (!singleActive) return [];
    const inProg = singleActive.orders.filter(o => o.status === "In Progress");
    const map: Record<string, number> = {};
    inProg.forEach(o => { map[o.style] = (map[o.style] ?? 0) + o.orderQty; });
    return Object.entries(map).map(([style, qty]) => ({ style, qty }));
  }, [singleActive]);

  const chartData  = singleActive ? styleData  : buyerData;
  const chartTitle = singleActive
    ? `${singleActive.buyer} — In Progress by Style`
    : "Order Qty by Buyer";
  const chartSub   = singleActive
    ? "Proportion of in-progress order qty per style"
    : "Proportion of total order quantity per buyer";
  const colors     = singleActive ? STYLE_COLORS : BUYER_COLORS;

  return (
    <div className="flex gap-4">
      {/* Left */}
      <div className="flex flex-col gap-3 w-72 flex-shrink-0">
        {singleActive ? (
          // Style cards for single active buyer
          styleCards.map(({ style, qty }, i) => (
            <div key={style} className="bg-white rounded-2xl shadow-sm p-4 border-l-4 flex flex-col gap-1"
              style={{ borderLeftColor: STYLE_COLORS[i % STYLE_COLORS.length] }}>
              <p className="font-bold text-gray-800 text-sm">{style}</p>
              <p className="text-2xl font-bold text-gray-800">{qty.toLocaleString()}</p>
              <p className="text-xs text-gray-400">In Progress Qty</p>
            </div>
          ))
        ) : (
          // Buyer cards
          buyerGroups.map(({ buyer, orders: bo, color }) => (
            <BuyerCard key={buyer} buyer={buyer} orders={bo} color={color}
              onClick={() => setDetailBuyer(buyer)} />
          ))
        )}
      </div>

      {/* Right: pie chart */}
      <div className="flex-1 bg-white rounded-2xl shadow-sm p-5 flex flex-col">
        <h2 className="font-bold text-gray-800 text-sm mb-1">{chartTitle}</h2>
        <p className="text-xs text-gray-400 mb-4">{chartSub}</p>
        <div className="flex flex-1 items-center gap-6">
          <div className="w-56 h-56 flex-shrink-0">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chartData} cx="50%" cy="50%"
                  innerRadius={55} outerRadius={90}
                  paddingAngle={2} dataKey="value">
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={colors[i % colors.length]} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Legend */}
          <div className="flex flex-col gap-2 flex-1">
            {chartData.map((d, i) => (
              <div key={d.name} className="flex items-center gap-3">
                <div className="w-3 h-3 rounded-full flex-shrink-0"
                  style={{ backgroundColor: colors[i % colors.length] }} />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-0.5">
                    <span className="text-xs font-semibold text-gray-700">{d.name}</span>
                    <span className="text-xs font-bold text-gray-600">{d.pct}%</span>
                  </div>
                  <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${d.pct}%`, backgroundColor: colors[i % colors.length] }} />
                  </div>
                  <p className="text-[10px] text-gray-400 mt-0.5">{d.value.toLocaleString()} pcs</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Buyer Detail Modal */}
      {detailBuyer && (() => {
        const g = buyerGroups.find(b => b.buyer === detailBuyer)!;
        return <BuyerDetailModal buyer={g.buyer} orders={g.orders} color={g.color} onClose={() => setDetailBuyer(null)} />;
      })()}
    </div>
  );
}

function OrderModal({ initial, onSave, onClose }: {
  initial?: Order;
  onSave: (o: Omit<Order, "id" | "status">) => void;
  onClose: () => void;
}) {
  const [buyer, setBuyer]               = useState(initial?.buyer ?? "");
  const [aoNumber, setAoNumber]         = useState(initial?.aoNumber ?? "");
  const [style, setStyle]               = useState(initial?.style ?? "");
  const [color, setColor]               = useState(initial?.color ?? "");
  const [orderQty, setOrderQty]         = useState(initial?.orderQty?.toString() ?? "");
  const [hourlyTarget, setHourlyTarget] = useState(initial?.hourlyTarget?.toString() ?? "");
  const [exFtyDate, setExFtyDate]       = useState(initial?.exFtyDate ?? "");

  const canSave = buyer && aoNumber && style && color && orderQty && hourlyTarget && exFtyDate;

  function handleSave() {
    if (!canSave) return;
    onSave({ buyer, aoNumber, style, color, orderQty: Number(orderQty), hourlyTarget: Number(hourlyTarget), exFtyDate });
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-800">{initial ? "Edit Order" : "New Order"}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={16} /></button>
        </div>
        <div className="space-y-3">
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Buyer <span className="text-red-400">*</span></label>
            <input value={buyer} onChange={e => setBuyer(e.target.value)} placeholder="e.g. MKS"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">AO Number <span className="text-red-400">*</span></label>
            <input value={aoNumber} onChange={e => setAoNumber(e.target.value)} placeholder="e.g. MKS-0001"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Style <span className="text-red-400">*</span></label>
            <input value={style} onChange={e => setStyle(e.target.value)} placeholder="e.g. Large Tote"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Color <span className="text-red-400">*</span></label>
            <input value={color} onChange={e => setColor(e.target.value)} placeholder="e.g. Black"
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Order Qty <span className="text-red-400">*</span></label>
              <input value={orderQty} onChange={e => setOrderQty(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 500" inputMode="numeric"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Hourly Target <span className="text-red-400">*</span></label>
              <input value={hourlyTarget} onChange={e => setHourlyTarget(e.target.value.replace(/\D/g, ""))}
                placeholder="e.g. 35" inputMode="numeric"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Ex-Fty Date <span className="text-red-400">*</span></label>
            <input type="date" value={exFtyDate} onChange={e => setExFtyDate(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
          </div>
        </div>
        <div className="flex gap-2 justify-end mt-6">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-xl">Cancel</button>
          <button disabled={!canSave} onClick={handleSave}
            className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition">
            {initial ? "Save Changes" : "Add Order"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Confirm Delete ───────────────────────────────────────────────────────────

function ConfirmDelete({ id, onConfirm, onCancel }: { id: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xs p-6 text-center">
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Trash2 size={20} className="text-red-500" />
        </div>
        <h3 className="font-bold text-gray-800 mb-1">Delete Order?</h3>
        <p className="text-sm text-gray-500 mb-5">Order <span className="font-medium text-gray-700">{id}</span> will be permanently deleted.</p>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 px-4 py-2 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition">Cancel</button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2 text-sm text-white bg-red-500 hover:bg-red-600 rounded-xl transition">Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function OrderManagement() {
  const [orders, setOrders]           = useState<Order[]>(initialOrders);
  const [addOpen, setAddOpen]         = useState(false);
  const [editTarget, setEditTarget]   = useState<Order | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [search, setSearch]           = useState("");
  const [filterBuyer, setFilterBuyer] = useState("All");
  const [filterStatus, setFilterStatus] = useState<"All" | OrderStatus>("All");

  // Unique buyers
  const buyers = useMemo(() => ["All", ...Array.from(new Set(orders.map(o => o.buyer)))], [orders]);

  // Filtered table rows
  const filtered = useMemo(() => orders.filter(o => {
    const matchSearch = search === "" ||
      o.buyer.toLowerCase().includes(search.toLowerCase()) ||
      o.aoNumber.toLowerCase().includes(search.toLowerCase()) ||
      o.style.toLowerCase().includes(search.toLowerCase()) ||
      o.id.toLowerCase().includes(search.toLowerCase());
    const matchBuyer  = filterBuyer === "All" || o.buyer === filterBuyer;
    const matchStatus = filterStatus === "All" || o.status === filterStatus;
    return matchSearch && matchBuyer && matchStatus;
  }), [orders, search, filterBuyer, filterStatus]);

  // Pagination
  const {
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    totalItems,
    paginatedData
  } = usePagination({
    data: filtered,
    dependencies: [search, filterBuyer, filterStatus]
  });

  function handleAdd(o: Omit<Order, "id" | "status">) {
    setOrders(prev => [...prev, { ...o, id: genId(prev), status: "In Progress" }]);
  }
  function handleEdit(o: Omit<Order, "id" | "status">) {
    setOrders(prev => prev.map(x => x.id === editTarget!.id ? { ...x, ...o } : x));
  }
  function handleDelete(id: string) {
    setOrders(prev => prev.filter(x => x.id !== id));
    setDeleteTarget(null);
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
            <ClipboardList size={18} className="text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Order Management</h1>
            <p className="text-sm text-gray-400">Track and manage production orders</p>
          </div>
        </div>
        <button onClick={() => setAddOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-indigo-700 transition">
          <Plus size={15} /> New Order
        </button>
      </div>

      {/* Charts */}
      <ChartsSection orders={orders} />

      {/* Search & Filter */}
      <div className="bg-white rounded-xl shadow-sm p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input value={search} onChange={e => setSearch(e.target.value)}
            placeholder="Search by buyer, AO, style, ID..."
            className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg w-full outline-none focus:border-indigo-300 transition" />
        </div>
        <select value={filterBuyer} onChange={e => setFilterBuyer(e.target.value)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 outline-none focus:border-indigo-300 text-gray-600">
          {buyers.map(b => <option key={b}>{b}</option>)}
        </select>
        <select value={filterStatus} onChange={e => setFilterStatus(e.target.value as typeof filterStatus)}
          className="text-sm border border-gray-200 rounded-lg px-3 py-2 bg-gray-50 outline-none focus:border-indigo-300 text-gray-600">
          <option value="All">All Status</option>
          <option value="In Progress">In Progress</option>
          <option value="Completed">Completed</option>
        </select>
        {(search || filterBuyer !== "All" || filterStatus !== "All") && (
          <button onClick={() => { setSearch(""); setFilterBuyer("All"); setFilterStatus("All"); }}
            className="text-xs text-gray-400 hover:text-gray-600 underline">
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      <div className="bg-white rounded-xl shadow-sm overflow-hidden">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50">
              {["Order ID","Buyer","AO Number","Style","Color","Order Qty","Hourly Target","Ex-Fty Date","Status","Action"].map(h => (
                <th key={h} className="text-left px-5 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {paginatedData.length === 0 && (
              <tr><td colSpan={10} className="text-center py-10 text-gray-400 text-sm">No orders found.</td></tr>
            )}
            {paginatedData.map(o => (
              <tr key={o.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                <td className="px-5 py-3.5 font-mono text-xs text-gray-500">{o.id}</td>
                <td className="px-5 py-3.5 font-medium text-gray-700">{o.buyer}</td>
                <td className="px-5 py-3.5 text-gray-600">{o.aoNumber}</td>
                <td className="px-5 py-3.5 text-gray-600">{o.style}</td>
                <td className="px-5 py-3.5 text-gray-600">{o.color}</td>
                <td className="px-5 py-3.5 text-gray-700 font-medium">{o.orderQty.toLocaleString()}</td>
                <td className="px-5 py-3.5 text-gray-700">{o.hourlyTarget}</td>
                <td className="px-5 py-3.5 text-gray-500 text-xs">{o.exFtyDate}</td>
                <td className="px-5 py-3.5">
                  <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${statusStyle[o.status]}`}>{o.status}</span>
                </td>
                <td className="px-5 py-3.5">
                  <ActionMenu
                    onEdit={() => setEditTarget(o)}
                    onDelete={() => setDeleteTarget(o)}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalItems={totalItems}
          itemsPerPage={itemsPerPage}
          onPageChange={setCurrentPage}
          onItemsPerPageChange={setItemsPerPage}
        />
      </div>

      {/* Modals */}
      {addOpen    && <OrderModal onSave={handleAdd} onClose={() => setAddOpen(false)} />}
      {editTarget && <OrderModal initial={editTarget} onSave={handleEdit} onClose={() => setEditTarget(null)} />}
      {deleteTarget && <ConfirmDelete id={deleteTarget.id} onConfirm={() => handleDelete(deleteTarget.id)} onCancel={() => setDeleteTarget(null)} />}
    </div>
  );
}

// ─── Order Modal ──────────────────────────────────────────────────────────────
