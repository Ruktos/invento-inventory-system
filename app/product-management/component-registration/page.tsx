"use client";
import { useState, useRef, useCallback, useEffect, useMemo } from "react";
import Cropper from "react-easy-crop";
import { Cpu, Plus, X, ZoomIn, ZoomOut, Camera, Search, Pencil, Trash2, ChevronRight, ChevronDown } from "lucide-react";
import { getOrders, getComponents, setComponents, subscribe } from "@/lib/store";
import type { Order, Component } from "@/lib/store";
import { getCroppedImg, type CropArea } from "@/lib/cropImage";
import Pagination from "@/components/Pagination";
import { usePagination } from "@/lib/usePagination";

// ─── Helpers & Types ──────────────────────────────────────────────────────────

function genId() { return Math.random().toString(36).slice(2, 8).toUpperCase(); }

// ─── Order Row Component ──────────────────────────────────────────────────────

function OrderRow({ 
  order, 
  onBulkAdd, 
  onEditComponent, 
  onDeleteComponent, 
  onBulkDelete 
}: { 
  order: Order;
  onBulkAdd: (orderId: string, existing: Component[]) => void;
  onEditComponent: (orderId: string, component: Component) => void;
  onDeleteComponent: (orderId: string, component: Component) => void;
  onBulkDelete: (orderId: string, selectedIds: Set<string>) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [comps, setComps] = useState<Component[]>(() => getComponents()[order.id] ?? []);
  const [selectedComponents, setSelectedComponents] = useState<Set<string>>(new Set());

  useEffect(() => {
    return subscribe(() => setComps(getComponents()[order.id] ?? []));
  }, [order.id]);

  function toggleComponentSelection(componentId: string) {
    setSelectedComponents(prev => {
      const next = new Set(prev);
      if (next.has(componentId)) {
        next.delete(componentId);
      } else {
        next.add(componentId);
      }
      return next;
    });
  }

  function toggleAllComponents() {
    setSelectedComponents(prev => 
      prev.size === comps.length ? new Set() : new Set(comps.map(c => c.id))
    );
  }

  const statusColor = order.status === "In Progress"
    ? "text-blue-600 bg-blue-50 border-blue-200"
    : "text-green-600 bg-green-50 border-green-200";

  const allSelected = comps.length > 0 && selectedComponents.size === comps.length;
  const someSelected = selectedComponents.size > 0 && !allSelected;

  return (
    <>
      {/* Main order row */}
      <tr className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
        <td className="px-4 py-3">
          <button
            onClick={() => setExpanded(!expanded)}
            className="p-1 hover:bg-gray-200 rounded text-gray-400 transition flex items-center"
          >
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </button>
        </td>
        <td className="px-4 py-3">
          <p className="text-sm font-bold text-gray-800">{order.aoNumber}</p>
        </td>
        <td className="px-4 py-3">
          <p className="text-sm font-semibold text-gray-700">{order.buyer}</p>
        </td>
        <td className="px-4 py-3">
          <p className="text-sm text-gray-700">{order.style}</p>
        </td>
        <td className="px-4 py-3">
          <p className="text-sm text-gray-700">{order.color}</p>
        </td>
        <td className="px-4 py-3">
          <span className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${statusColor}`}>
            {order.status}
          </span>
        </td>
        <td className="px-4 py-3 text-center">
          <div className="flex items-center justify-center">
            <span className="text-xs font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 px-2 py-1 rounded-lg">
              {comps.length} parts
            </span>
          </div>
        </td>
        <td className="px-4 py-3 text-right">
          <div className="flex items-center justify-end gap-2">
            {selectedComponents.size > 0 && (
              <button
                onClick={() => onBulkDelete(order.id, selectedComponents)}
                className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 px-2 py-1 rounded-lg hover:bg-red-100 transition"
              >
                Delete {selectedComponents.size}
              </button>
            )}
            <button
              onClick={() => onBulkAdd(order.id, comps)}
              className="text-xs font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 px-2 py-1 rounded-lg hover:bg-indigo-100 transition flex items-center gap-1"
            >
              <Plus size={11} /> Add
            </button>
          </div>
        </td>
      </tr>

      {/* Expanded components section */}
      {expanded && comps.length > 0 && (
        <tr>
          <td colSpan={8} className="bg-gray-50 px-4 py-4 border-b border-gray-100">
            <div className="pl-8">
              <div className="bg-white rounded-xl overflow-hidden border border-gray-200">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-gray-100 bg-gray-50">
                      <th className="px-4 py-2.5 w-10">
                        <input
                          type="checkbox"
                          checked={allSelected}
                          ref={el => { if (el) el.indeterminate = someSelected; }}
                          onChange={toggleAllComponents}
                          className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                        />
                      </th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-400 uppercase tracking-wide">Photo</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-400 uppercase tracking-wide">Part No</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-400 uppercase tracking-wide">Part Name</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-400 uppercase tracking-wide">Pcs / Bag</th>
                      <th className="text-left px-4 py-2.5 text-xs font-medium text-gray-400 uppercase tracking-wide">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {comps.map(c => {
                      const isSelected = selectedComponents.has(c.id);
                      return (
                        <tr key={c.id} className={`border-b border-gray-50 transition-colors ${isSelected ? "bg-red-50" : "hover:bg-gray-50"}`}>
                          <td className="px-4 py-2.5">
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => toggleComponentSelection(c.id)}
                              className="w-4 h-4 rounded accent-indigo-600 cursor-pointer"
                            />
                          </td>
                          <td className="px-4 py-2.5">
                            <div className="w-10 h-10 rounded-lg overflow-hidden border border-gray-100 bg-gray-50 flex items-center justify-center">
                              {c.photo
                                ? <img src={c.photo} alt={c.partName} className="w-full h-full object-cover" />
                                : <span className="text-gray-300 text-xs">—</span>
                              }
                            </div>
                          </td>
                          <td className="px-4 py-2.5 font-mono text-xs text-gray-500">{c.partNo}</td>
                          <td className="px-4 py-2.5 font-medium text-gray-700">{c.partName}</td>
                          <td className="px-4 py-2.5 text-gray-700">{c.pcsPerBag}</td>
                          <td className="px-4 py-2.5">
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => onEditComponent(order.id, c)}
                                className="p-1.5 hover:bg-indigo-50 rounded text-gray-400 hover:text-indigo-600 transition"
                              >
                                <Pencil size={13} />
                              </button>
                              <button
                                onClick={() => onDeleteComponent(order.id, c)}
                                className="p-1.5 hover:bg-red-50 rounded text-gray-400 hover:text-red-600 transition"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

export default function ComponentRegistration() {
  const [orders, setOrdersState] = useState<Order[]>(() => getOrders());
  const [search, setSearch] = useState("");
  const [modalState, setModalState] = useState<{
    type: 'bulk' | 'edit' | 'delete' | 'bulkDelete' | null;
    data?: any;
  }>({ type: null });

  useEffect(() => {
    return subscribe(() => setOrdersState([...getOrders()]));
  }, []);

  // Modal handlers
  function handleBulkAdd(orderId: string, existing: Component[]) {
    setModalState({ 
      type: 'bulk', 
      data: { orderId, existing } 
    });
  }

  function handleEditComponent(orderId: string, component: Component) {
    setModalState({ 
      type: 'edit', 
      data: { orderId, component } 
    });
  }

  function handleDeleteComponent(orderId: string, component: Component) {
    setModalState({ 
      type: 'delete', 
      data: { orderId, component } 
    });
  }

  function handleBulkDelete(orderId: string, selectedIds: Set<string>) {
    setModalState({ 
      type: 'bulkDelete', 
      data: { orderId, selectedIds } 
    });
  }

  // Modal save handlers
  function saveBulkAdd(rows: Omit<Component, "id">[]) {
    const orderId = modalState.data.orderId;
    const existing = getComponents()[orderId] ?? [];
    const updated = [...existing, ...rows.map(r => ({ ...r, id: genId() }))];
    setComponents(orderId, updated);
    setModalState({ type: null });
  }

  function saveEdit(c: Omit<Component, "id">) {
    const { orderId, component } = modalState.data;
    const existing = getComponents()[orderId] ?? [];
    const updated = existing.map(x => x.id === component.id ? { ...c, id: x.id } : x);
    setComponents(orderId, updated);
    setModalState({ type: null });
  }

  function confirmDelete() {
    const { orderId, component } = modalState.data;
    const existing = getComponents()[orderId] ?? [];
    const updated = existing.filter(x => x.id !== component.id);
    setComponents(orderId, updated);
    setModalState({ type: null });
  }

  function confirmBulkDelete() {
    const { orderId, selectedIds } = modalState.data;
    const existing = getComponents()[orderId] ?? [];
    const updated = existing.filter(x => !selectedIds.has(x.id));
    setComponents(orderId, updated);
    setModalState({ type: null });
  }

  // Filter orders based on search
  const filteredOrders = useMemo(() => {
    if (!search.trim()) return orders;
    const q = search.toLowerCase();
    return orders.filter(o =>
      o.aoNumber.toLowerCase().includes(q) ||
      o.buyer.toLowerCase().includes(q) ||
      o.style.toLowerCase().includes(q) ||
      o.color.toLowerCase().includes(q)
    );
  }, [orders, search]);

  // Pagination
  const {
    currentPage,
    setCurrentPage,
    itemsPerPage,
    setItemsPerPage,
    totalItems,
    paginatedData
  } = usePagination({
    data: filteredOrders,
    dependencies: [search]
  });

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
            <Cpu size={18} className="text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Component Registration</h1>
            <p className="text-sm text-gray-400">Register parts per style from active orders</p>
          </div>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl shadow-sm p-4 flex items-center gap-3">
        <div className="relative flex-1">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by AO Number, Buyer, Style, Color..."
            className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-200 rounded-lg w-full outline-none focus:border-indigo-300 transition"
          />
        </div>
        {search && (
          <button
            onClick={() => setSearch("")}
            className="text-xs text-gray-400 hover:text-gray-600 underline"
          >
            Clear
          </button>
        )}
      </div>

      {/* Table */}
      {paginatedData.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 text-center text-gray-400 text-sm">
          {search ? "No orders match your search." : "No orders found. Add orders in Order Management first."}
        </div>
      ) : (
        <div className="bg-white rounded-xl shadow-sm overflow-hidden border border-gray-100">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 bg-gray-50">
                <th className="px-4 py-3 w-10"></th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">AO Number</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">Buyer</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">Style</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">Color</th>
                <th className="text-left px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">Status</th>
                <th className="text-center px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">Part Registration</th>
                <th className="text-right px-4 py-3 text-xs font-medium text-gray-400 uppercase tracking-wide">Actions</th>
              </tr>
            </thead>
            <tbody>
              {paginatedData.map(order => (
                <OrderRow 
                  key={order.id} 
                  order={order}
                  onBulkAdd={handleBulkAdd}
                  onEditComponent={handleEditComponent}
                  onDeleteComponent={handleDeleteComponent}
                  onBulkDelete={handleBulkDelete}
                />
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
      )}

      {/* Modals */}
      {modalState.type === 'bulk' && (
        <BulkComponentModal
          existing={modalState.data.existing}
          onSave={saveBulkAdd}
          onClose={() => setModalState({ type: null })}
        />
      )}
      {modalState.type === 'edit' && (
        <SingleEditModal
          initial={modalState.data.component}
          onSave={saveEdit}
          onClose={() => setModalState({ type: null })}
        />
      )}
      {modalState.type === 'delete' && (
        <ConfirmDelete
          name={modalState.data.component.partName}
          onConfirm={confirmDelete}
          onCancel={() => setModalState({ type: null })}
        />
      )}
      {modalState.type === 'bulkDelete' && (
        <BulkDeleteModal
          count={modalState.data.selectedIds.size}
          onConfirm={confirmBulkDelete}
          onCancel={() => setModalState({ type: null })}
        />
      )}
    </div>
  );
}

// Modal components will be added next...

// ─── Image Crop Modal ─────────────────────────────────────────────────────────

function ImageCropModal({ imageSrc, onDone, onCancel }: {
  imageSrc: string;
  onDone: (cropped: string) => void;
  onCancel: () => void;
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<CropArea | null>(null);

  const onCropComplete = useCallback((_: unknown, px: CropArea) => setCroppedArea(px), []);

  async function handleDone() {
    if (!croppedArea) return;
    onDone(await getCroppedImg(imageSrc, croppedArea));
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800">Adjust Photo</h3>
          <button onClick={onCancel} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={16} /></button>
        </div>
        <div className="relative w-full h-56 bg-gray-900 rounded-xl overflow-hidden">
          <Cropper image={imageSrc} crop={crop} zoom={zoom} aspect={1}
            cropShape="rect" showGrid={true}
            onCropChange={setCrop} onZoomChange={setZoom} onCropComplete={onCropComplete} />
        </div>
        <div className="flex items-center gap-3 mt-4">
          <ZoomOut size={14} className="text-gray-400 flex-shrink-0" />
          <input type="range" min={1} max={3} step={0.05} value={zoom}
            onChange={e => setZoom(Number(e.target.value))} className="flex-1 accent-indigo-600" />
          <ZoomIn size={14} className="text-gray-400 flex-shrink-0" />
        </div>
        <div className="flex gap-2 justify-end mt-4">
          <button onClick={onCancel} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-xl">Cancel</button>
          <button onClick={handleDone} className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700">Apply</button>
        </div>
      </div>
    </div>
  );
}

// ─── Bulk Component Modal ─────────────────────────────────────────────────────

const BULK_ROWS = 20;

interface BulkRow {
  partNo: string;
  partName: string;
  pcsPerBag: string;
  photo: string | null;
}

function emptyRow(index: number): BulkRow {
  return { partNo: `Part-${String(index + 1).padStart(2, "0")}`, partName: "", pcsPerBag: "1", photo: null };
}

function BulkComponentModal({ existing, onSave, onClose }: {
  existing: Component[];
  onSave: (rows: Omit<Component, "id">[]) => void;
  onClose: () => void;
}) {
  const startIdx = existing.length;
  const [rows, setRows] = useState<BulkRow[]>(() =>
    Array.from({ length: BULK_ROWS }, (_, i) => emptyRow(startIdx + i))
  );
  const [cropTarget, setCropTarget] = useState<{ rowIdx: number; src: string } | null>(null);
  const fileRefs = useRef<(HTMLInputElement | null)[]>([]);
  const inputRefs = useRef<(HTMLInputElement | null)[][]>(
    Array.from({ length: BULK_ROWS }, () => [null, null, null])
  );

  function updateRow(i: number, field: keyof BulkRow, value: string | null) {
    setRows(prev => prev.map((r, idx) => idx === i ? { ...r, [field]: value } : r));
  }

  function handleKeyDown(e: React.KeyboardEvent, rowIdx: number, colIdx: number) {
    if (e.key === "Tab" || e.key === "Enter") {
      e.preventDefault();
      const nextCol = colIdx + 1;
      if (nextCol < 3) {
        inputRefs.current[rowIdx]?.[nextCol]?.focus();
      } else {
        const nextRow = rowIdx + 1;
        if (nextRow < BULK_ROWS) inputRefs.current[nextRow]?.[0]?.focus();
      }
    }
  }

  function handleFileChange(rowIdx: number, e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => setCropTarget({ rowIdx, src: ev.target?.result as string });
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  const filledRows = rows.filter(r => r.partName.trim());

  function handleSave() {
    const result = filledRows.map(r => ({
      partNo: r.partNo.trim() || `Part-${String(rows.indexOf(r) + 1 + startIdx).padStart(2, "0")}`,
      partName: r.partName.trim(),
      pcsPerBag: Math.max(1, Number(r.pcsPerBag) || 1),
      photo: r.photo,
    }));
    onSave(result);
    onClose();
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-3xl flex flex-col max-h-[90vh]">
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 flex-shrink-0">
            <div>
              <h2 className="font-bold text-gray-800">Bulk Add Components</h2>
              <p className="text-xs text-gray-400 mt-0.5">
                Fill in parts — use <kbd className="bg-gray-100 px-1 rounded text-[10px]">Tab</kbd> or <kbd className="bg-gray-100 px-1 rounded text-[10px]">Enter</kbd> to move between cells
              </p>
            </div>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={16} /></button>
          </div>

          <div className="overflow-y-auto flex-1">
            <table className="w-full text-sm border-collapse">
              <thead className="sticky top-0 bg-gray-50 z-10">
                <tr className="border-b border-gray-200">
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-400 uppercase tracking-wide w-8">#</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-400 uppercase tracking-wide w-28">Photo</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-400 uppercase tracking-wide w-32">Part No</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-400 uppercase tracking-wide">Part Name</th>
                  <th className="text-left px-3 py-2.5 text-xs font-medium text-gray-400 uppercase tracking-wide w-24">Pcs/Bag</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => {
                  const isFilled = row.partName.trim() !== "";
                  return (
                    <tr key={i} className={`border-b border-gray-50 transition-colors ${isFilled ? "bg-indigo-50/30" : "hover:bg-gray-50"}`}>
                      <td className="px-3 py-1.5 text-xs text-gray-300 font-mono">{i + 1}</td>
                      <td className="px-3 py-1.5">
                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => fileRefs.current[i]?.click()}
                            className={`w-9 h-9 rounded-lg border overflow-hidden flex items-center justify-center transition flex-shrink-0
                              ${row.photo ? "border-indigo-200" : "border-dashed border-gray-200 hover:border-indigo-300 bg-gray-50"}`}
                          >
                            {row.photo
                              ? <img src={row.photo} alt="" className="w-full h-full object-cover" />
                              : <Camera size={13} className="text-gray-300" />
                            }
                          </button>
                          {row.photo && (
                            <button type="button" onClick={() => updateRow(i, "photo", null)}
                              className="text-gray-300 hover:text-red-400 transition">
                              <X size={11} />
                            </button>
                          )}
                          <input ref={el => { fileRefs.current[i] = el; }} type="file" accept="image/*"
                            className="hidden" onChange={e => handleFileChange(i, e)} />
                        </div>
                      </td>
                      <td className="px-3 py-1.5">
                        <input
                          ref={el => { if (!inputRefs.current[i]) inputRefs.current[i] = []; inputRefs.current[i][0] = el; }}
                          value={row.partNo}
                          onChange={e => updateRow(i, "partNo", e.target.value)}
                          onKeyDown={e => handleKeyDown(e, i, 0)}
                          className="w-full border border-transparent rounded-lg px-2 py-1.5 text-xs font-mono text-gray-600
                            bg-transparent hover:border-gray-200 focus:border-indigo-400 focus:bg-white outline-none transition"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <input
                          ref={el => { if (!inputRefs.current[i]) inputRefs.current[i] = []; inputRefs.current[i][1] = el; }}
                          value={row.partName}
                          onChange={e => updateRow(i, "partName", e.target.value)}
                          onKeyDown={e => handleKeyDown(e, i, 1)}
                          placeholder={`Part name ${i + 1}`}
                          className="w-full border border-transparent rounded-lg px-2 py-1.5 text-sm text-gray-700
                            bg-transparent hover:border-gray-200 focus:border-indigo-400 focus:bg-white outline-none transition placeholder:text-gray-200"
                        />
                      </td>
                      <td className="px-3 py-1.5">
                        <input
                          ref={el => { if (!inputRefs.current[i]) inputRefs.current[i] = []; inputRefs.current[i][2] = el; }}
                          value={row.pcsPerBag}
                          onChange={e => updateRow(i, "pcsPerBag", e.target.value.replace(/\D/g, ""))}
                          onKeyDown={e => handleKeyDown(e, i, 2)}
                          inputMode="numeric"
                          className="w-full border border-transparent rounded-lg px-2 py-1.5 text-sm text-gray-700
                            bg-transparent hover:border-gray-200 focus:border-indigo-400 focus:bg-white outline-none transition text-center"
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex items-center justify-between px-6 py-4 border-t border-gray-100 flex-shrink-0">
            <p className="text-xs text-gray-400">
              {filledRows.length > 0
                ? <span className="text-indigo-600 font-semibold">{filledRows.length} part{filledRows.length > 1 ? "s" : ""}</span>
                : "No parts"} ready to save
            </p>
            <div className="flex gap-2">
              <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-xl">Cancel</button>
              <button
                disabled={filledRows.length === 0}
                onClick={handleSave}
                className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 transition"
              >
                Save {filledRows.length > 0 ? `${filledRows.length} Parts` : ""}
              </button>
            </div>
          </div>
        </div>
      </div>

      {cropTarget && (
        <ImageCropModal
          imageSrc={cropTarget.src}
          onDone={cropped => { updateRow(cropTarget.rowIdx, "photo", cropped); setCropTarget(null); }}
          onCancel={() => setCropTarget(null)}
        />
      )}
    </>
  );
}

// ─── Single Edit Modal ────────────────────────────────────────────────────────

function SingleEditModal({ initial, onSave, onClose }: {
  initial: Component;
  onSave: (c: Omit<Component, "id">) => void;
  onClose: () => void;
}) {
  const [partNo, setPartNo] = useState(initial.partNo);
  const [partName, setPartName] = useState(initial.partName);
  const [pcs, setPcs] = useState(initial.pcsPerBag.toString());
  const [photo, setPhoto] = useState<string | null>(initial.photo);
  const [rawImg, setRawImg] = useState<string | null>(null);
  const [showCrop, setShowCrop] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]; if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setRawImg(ev.target?.result as string); setShowCrop(true); };
    reader.readAsDataURL(file); e.target.value = "";
  }

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-gray-800">Edit Component</h2>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={16} /></button>
          </div>
          <div className="flex flex-col items-center mb-5">
            <div onClick={() => fileRef.current?.click()}
              className="w-20 h-20 rounded-xl border-2 border-dashed border-indigo-300 flex items-center justify-center cursor-pointer hover:border-indigo-500 overflow-hidden bg-indigo-50 transition group relative">
              {photo ? <img src={photo} alt="part" className="w-full h-full object-cover" /> : <Camera size={22} className="text-indigo-400" />}
              {photo && <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition rounded-xl"><Camera size={16} className="text-white" /></div>}
            </div>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFile} />
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Part No</label>
              <input value={partNo} onChange={e => setPartNo(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Part Name</label>
              <input value={partName} onChange={e => setPartName(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Pcs / Bag</label>
              <input value={pcs} onChange={e => setPcs(e.target.value.replace(/\D/g, ""))} inputMode="numeric"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
          </div>
          <div className="flex gap-2 justify-end mt-6">
            <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-xl">Cancel</button>
            <button onClick={() => { onSave({ partNo, partName, pcsPerBag: Number(pcs) || 1, photo }); onClose(); }}
              className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 transition">Save Changes</button>
          </div>
        </div>
      </div>
      {showCrop && rawImg && (
        <ImageCropModal imageSrc={rawImg} onDone={c => { setPhoto(c); setShowCrop(false); }} onCancel={() => setShowCrop(false)} />
      )}
    </>
  );
}

// ─── Confirm Delete ───────────────────────────────────────────────────────────

function ConfirmDelete({ name, onConfirm, onCancel }: { name: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xs p-6 text-center">
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <X size={20} className="text-red-500" />
        </div>
        <h3 className="font-bold text-gray-800 mb-1">Delete Component?</h3>
        <p className="text-sm text-gray-500 mb-5"><span className="font-medium text-gray-700">{name}</span> will be removed.</p>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 px-4 py-2 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl">Cancel</button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2 text-sm text-white bg-red-500 hover:bg-red-600 rounded-xl">Delete</button>
        </div>
      </div>
    </div>
  );
}

// ─── Bulk Delete Modal ────────────────────────────────────────────────────────

function BulkDeleteModal({ count, onConfirm, onCancel }: { count: number; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xs p-6 text-center">
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <X size={20} className="text-red-500" />
        </div>
        <h3 className="font-bold text-gray-800 mb-1">Delete {count} Components?</h3>
        <p className="text-sm text-gray-500 mb-5">
          This will permanently remove <span className="font-semibold text-gray-700">{count} selected part{count > 1 ? "s" : ""}</span>.
        </p>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 px-4 py-2 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl">Cancel</button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2 text-sm text-white bg-red-500 hover:bg-red-600 rounded-xl">Delete All</button>
        </div>
      </div>
    </div>
  );
}
