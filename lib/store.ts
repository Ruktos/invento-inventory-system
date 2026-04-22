// Simple in-memory shared store using module-level state + listeners
// In production this would be replaced with a proper state manager or API

export interface Order {
  id: string;
  buyer: string;
  aoNumber: string;
  style: string;
  color: string;
  orderQty: number;
  hourlyTarget: number;
  exFtyDate: string;
  status: "In Progress" | "Completed";
}

export interface Component {
  id: string;
  partNo: string;
  partName: string;
  pcsPerBag: number;
  photo: string | null;
}

export interface OrderComponents {
  [orderId: string]: Component[];
}

// ─── Initial seed data ────────────────────────────────────────────────────────

let _orders: Order[] = [
  { id: "ORD-1001", buyer: "MKS",  aoNumber: "MKS-0001", style: "Large Tote",     color: "Black", orderQty: 500,  hourlyTarget: 35, exFtyDate: "2026-04-28", status: "In Progress" },
  { id: "ORD-1002", buyer: "H&M",  aoNumber: "HM-0042",  style: "Mini Crossbody", color: "Tan",   orderQty: 1200, hourlyTarget: 42, exFtyDate: "2026-04-30", status: "In Progress" },
  { id: "ORD-1003", buyer: "ZARA", aoNumber: "ZR-0018",  style: "Bucket Bag",     color: "Brown", orderQty: 750,  hourlyTarget: 30, exFtyDate: "2026-05-05", status: "Completed"   },
  { id: "ORD-1004", buyer: "MKS",  aoNumber: "MKS-0002", style: "Shoulder Bag",   color: "Navy",  orderQty: 300,  hourlyTarget: 28, exFtyDate: "2026-05-10", status: "In Progress" },
  { id: "ORD-1005", buyer: "H&M",  aoNumber: "HM-0043",  style: "Tote Bag",       color: "Beige", orderQty: 800,  hourlyTarget: 38, exFtyDate: "2026-05-15", status: "Completed"   },
  { id: "ORD-1006", buyer: "ZARA", aoNumber: "ZR-0019",  style: "Clutch Bag",     color: "Red",   orderQty: 400,  hourlyTarget: 25, exFtyDate: "2026-05-20", status: "In Progress" },
];

let _components: OrderComponents = {
  "ORD-1001": [
    { id: "c1", partNo: "Part-01", partName: "Front Panel",  pcsPerBag: 1, photo: null },
    { id: "c2", partNo: "Part-02", partName: "Back Panel",   pcsPerBag: 1, photo: null },
    { id: "c3", partNo: "Part-03", partName: "Bottom",       pcsPerBag: 1, photo: null },
    { id: "c4", partNo: "Part-04", partName: "Gusset",       pcsPerBag: 2, photo: null },
    { id: "c5", partNo: "Part-05", partName: "Zipper",       pcsPerBag: 1, photo: null },
    { id: "c6", partNo: "Part-06", partName: "Patch",        pcsPerBag: 4, photo: null },
  ],
};

type Listener = () => void;
const listeners: Set<Listener> = new Set();

function notify() { listeners.forEach(l => l()); }

export function subscribe(fn: Listener) {
  listeners.add(fn);
  return () => { listeners.delete(fn); };
}

export function getOrders() { return _orders; }
export function getComponents() { return _components; }

export function setOrders(orders: Order[]) { _orders = orders; notify(); }

export function setComponents(orderId: string, comps: Component[]) {
  _components = { ..._components, [orderId]: comps };
  notify();
}
