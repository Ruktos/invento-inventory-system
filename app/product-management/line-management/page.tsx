"use client";
import { useState, useRef, useCallback, useEffect } from "react";
import Cropper from "react-easy-crop";
import {
  GitBranch, Plus, Pencil, Users, X,
  Camera, Trash2, ChevronDown, ChevronUp, ZoomIn, ZoomOut
} from "lucide-react";
import { getCroppedImg, type CropArea } from "@/lib/cropImage";
import ToggleSwitch from "@/components/ToggleSwitch";

// ─── Types ────────────────────────────────────────────────────────────────────

type LineStatus = "Active" | "Off";
type PersonnelRole = "Line Technician" | "Line Block Leader" | "Line Leader" | "Line ADM";

interface Personnel {
  id: string;
  name: string;
  nik: string;
  telp: string;
  role: PersonnelRole;
  photo: string | null;
}

interface Line {
  id: string;
  name: string;
  status: LineStatus;
  personnel: Personnel[];
}

// ─── Constants ────────────────────────────────────────────────────────────────

const ROLES: PersonnelRole[] = ["Line Technician", "Line Block Leader", "Line Leader", "Line ADM"];

const initialLines: Line[] = [
  {
    id: "L-001", name: "Line A", status: "Active",
    personnel: [
      { id: "p1", name: "Budi Santoso", nik: "20190001", telp: "081234567890", role: "Line Leader", photo: null },
      { id: "p2", name: "Siti Rahayu", nik: "20190002", telp: "082345678901", role: "Line ADM", photo: null },
    ],
  },
  { id: "L-002", name: "Line B", status: "Active", personnel: [] },
  { id: "L-003", name: "Line C", status: "Off", personnel: [] },
];

const roleColor: Record<PersonnelRole, string> = {
  "Line Technician":   "bg-amber-400 text-amber-900",
  "Line Block Leader": "bg-red-500 text-white",
  "Line Leader":       "bg-gray-400 text-white",
  "Line ADM":          "bg-gradient-to-r from-cyan-400 via-blue-400 to-indigo-400 text-white",
};

const ROLE_ORDER: Record<PersonnelRole, number> = {
  "Line Technician":   0,
  "Line Block Leader": 1,
  "Line Leader":       2,
  "Line ADM":          3,
};

function genId() {
  return Math.random().toString(36).slice(2, 8).toUpperCase();
}

// ─── Image Cropper Modal ──────────────────────────────────────────────────────

function ImageCropModal({
  imageSrc,
  onDone,
  onCancel,
}: {
  imageSrc: string;
  onDone: (cropped: string) => void;
  onCancel: () => void;
}) {
  const [crop, setCrop] = useState({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [croppedArea, setCroppedArea] = useState<CropArea | null>(null);

  const onCropComplete = useCallback((_: unknown, areaPixels: CropArea) => {
    setCroppedArea(areaPixels);
  }, []);

  async function handleDone() {
    if (!croppedArea) return;
    const result = await getCroppedImg(imageSrc, croppedArea);
    onDone(result);
  }

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/60">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-5">
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-bold text-gray-800">Adjust Photo</h3>
          <button onClick={onCancel} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400">
            <X size={16} />
          </button>
        </div>

        {/* Crop area */}
        <div className="relative w-full h-64 bg-gray-900 rounded-xl overflow-hidden">
          <Cropper
            image={imageSrc}
            crop={crop}
            zoom={zoom}
            aspect={1}
            cropShape="round"
            showGrid={false}
            onCropChange={setCrop}
            onZoomChange={setZoom}
            onCropComplete={onCropComplete}
          />
        </div>

        {/* Zoom slider */}
        <div className="flex items-center gap-3 mt-4">
          <ZoomOut size={15} className="text-gray-400 flex-shrink-0" />
          <input
            type="range"
            min={1}
            max={3}
            step={0.05}
            value={zoom}
            onChange={e => setZoom(Number(e.target.value))}
            className="flex-1 accent-indigo-600"
          />
          <ZoomIn size={15} className="text-gray-400 flex-shrink-0" />
        </div>
        <p className="text-xs text-gray-400 text-center mt-1">Drag to reposition · Scroll or slide to zoom</p>

        <div className="flex gap-2 justify-end mt-4">
          <button onClick={onCancel} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-xl">
            Cancel
          </button>
          <button
            onClick={handleDone}
            className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700"
          >
            Apply Crop
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Personnel Modal ──────────────────────────────────────────────────────────

function PersonnelModal({
  initial,
  onSave,
  onClose,
}: {
  initial?: Personnel;
  onSave: (p: Omit<Personnel, "id">) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [nik, setNik] = useState(initial?.nik ?? "");
  const [telp, setTelp] = useState(initial?.telp ?? "");
  const [role, setRole] = useState<PersonnelRole>(initial?.role ?? "Line Technician");
  const [rawImage, setRawImage] = useState<string | null>(null);
  const [croppedPhoto, setCroppedPhoto] = useState<string | null>(initial?.photo ?? null);
  const [showCropper, setShowCropper] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleNik(e: React.ChangeEvent<HTMLInputElement>) {
    setNik(e.target.value.replace(/\D/g, "").slice(0, 8));
  }

  function handleTelp(e: React.ChangeEvent<HTMLInputElement>) {
    setTelp(e.target.value.replace(/[^\d+]/g, "").slice(0, 15));
  }

  function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => { setRawImage(ev.target?.result as string); setShowCropper(true); };
    reader.readAsDataURL(file);
    e.target.value = "";
  }

  const nikValid = nik.length === 8;
  const canSave = name.trim() && nikValid && telp.trim();

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
        <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-gray-800">{initial ? "Edit Personnel" : "Add Personnel"}</h2>
            <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={16} /></button>
          </div>

          {/* Photo */}
          <div className="flex flex-col items-center mb-6">
            <div
              onClick={() => fileRef.current?.click()}
              className="w-24 h-24 rounded-full border-2 border-dashed border-indigo-300 flex items-center justify-center cursor-pointer hover:border-indigo-500 overflow-hidden bg-indigo-50 transition group relative"
            >
              {croppedPhoto
                ? <img src={croppedPhoto} alt="preview" className="w-full h-full object-cover" />
                : <Camera size={24} className="text-indigo-400" />
              }
              {croppedPhoto && (
                <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 flex items-center justify-center transition rounded-full">
                  <Camera size={18} className="text-white" />
                </div>
              )}
            </div>
            <p className="text-xs text-gray-400 mt-2">{croppedPhoto ? "Click to change photo" : "Click to upload photo"}</p>
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Full Name <span className="text-red-400">*</span></label>
              <input autoFocus value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Budi Prasetyo"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">NIK <span className="text-red-400">*</span></label>
              <div className="relative">
                <input value={nik} onChange={handleNik} placeholder="8-digit number" inputMode="numeric"
                  className={`w-full border rounded-xl px-4 py-2.5 text-sm outline-none transition pr-16 ${nik.length > 0 && !nikValid ? "border-red-300" : "border-gray-200 focus:border-indigo-400"}`} />
                <span className={`absolute right-3 top-1/2 -translate-y-1/2 text-xs font-mono ${nikValid ? "text-green-500" : "text-gray-400"}`}>{nik.length}/8</span>
              </div>
              {nik.length > 0 && !nikValid && <p className="text-xs text-red-400 mt-1">NIK must be exactly 8 digits</p>}
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Phone Number <span className="text-red-400">*</span></label>
              <input value={telp} onChange={handleTelp} placeholder="e.g. 085225116280" inputMode="tel"
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 transition" />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1">Role <span className="text-red-400">*</span></label>
              <select value={role} onChange={e => setRole(e.target.value as PersonnelRole)}
                className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 bg-white transition">
                {ROLES.map(r => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>

          <div className="flex gap-2 justify-end mt-6">
            <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-xl">Cancel</button>
            <button
              disabled={!canSave}
              onClick={() => { if (canSave) { onSave({ name: name.trim(), nik, telp, role, photo: croppedPhoto }); onClose(); } }}
              className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40 disabled:cursor-not-allowed transition"
            >
              {initial ? "Save Changes" : "Add Personnel"}
            </button>
          </div>
        </div>
      </div>

      {showCropper && rawImage && (
        <ImageCropModal
          imageSrc={rawImage}
          onDone={cropped => { setCroppedPhoto(cropped); setShowCropper(false); }}
          onCancel={() => setShowCropper(false)}
        />
      )}
    </>
  );
}

// ─── Line Modal ───────────────────────────────────────────────────────────────

function LineModal({
  initial, onSave, onClose,
}: {
  initial?: Line;
  onSave: (name: string) => void;
  onClose: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6">
        <div className="flex items-center justify-between mb-5">
          <h2 className="font-bold text-gray-800">{initial ? "Edit Line" : "Add New Line"}</h2>
          <button onClick={onClose} className="p-1.5 hover:bg-gray-100 rounded-lg text-gray-400"><X size={16} /></button>
        </div>
        <label className="block text-sm text-gray-500 mb-1">Line Name</label>
        <input
          autoFocus
          value={name}
          onChange={e => setName(e.target.value)}
          placeholder="e.g. Line F"
          className="w-full border border-gray-200 rounded-xl px-4 py-2.5 text-sm outline-none focus:border-indigo-400 mb-5"
        />
        <div className="flex gap-2 justify-end">
          <button onClick={onClose} className="px-4 py-2 text-sm text-gray-500 hover:bg-gray-100 rounded-xl">Cancel</button>
          <button
            disabled={!name.trim()}
            onClick={() => { if (name.trim()) { onSave(name.trim()); onClose(); } }}
            className="px-4 py-2 text-sm bg-indigo-600 text-white rounded-xl hover:bg-indigo-700 disabled:opacity-40"
          >
            {initial ? "Save Changes" : "Add Line"}
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Confirm Delete Dialog ────────────────────────────────────────────────────

function ConfirmDeleteDialog({
  name, onConfirm, onCancel,
}: {
  name: string;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/40">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-xs p-6 text-center">
        <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-3">
          <Trash2 size={20} className="text-red-500" />
        </div>
        <h3 className="font-bold text-gray-800 mb-1">Remove Personnel?</h3>
        <p className="text-sm text-gray-500 mb-5">
          <span className="font-medium text-gray-700">{name}</span> will be removed from this line.
        </p>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 px-4 py-2 text-sm text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl transition">
            Cancel
          </button>
          <button onClick={onConfirm} className="flex-1 px-4 py-2 text-sm text-white bg-red-500 hover:bg-red-600 rounded-xl transition">
            Remove
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Avatar Bubble ────────────────────────────────────────────────────────────

// ─── Role ring colors ─────────────────────────────────────────────────────────

const roleRingColor: Record<PersonnelRole, string> = {
  "Line Technician":   "ring-amber-400",
  "Line Block Leader": "ring-red-500",
  "Line Leader":       "ring-gray-400",
  "Line ADM":          "ring-cyan-400",
};

// ─── Avatar Bubble ────────────────────────────────────────────────────────────

function AvatarBubble({ p, index }: { p: Personnel; index: number }) {
  const [hovered, setHovered] = useState(false);
  const [clicked, setClicked] = useState(false);
  const [tooltipPos, setTooltipPos] = useState({ top: 0, left: 0 });
  const btnRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  function handleMouseEnter() {
    if (btnRef.current) {
      const r = btnRef.current.getBoundingClientRect();
      setTooltipPos({ top: r.bottom + window.scrollY + 8, left: r.left + r.width / 2 });
    }
    setHovered(true);
  }

  useEffect(() => {
    if (!clicked) return;
    function handle(e: MouseEvent) {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) setClicked(false);
    }
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [clicked]);

  const bgColors = ["bg-indigo-400","bg-amber-400","bg-red-400","bg-emerald-400","bg-purple-400","bg-pink-400"];
  const initials = p.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase();

  return (
    <div
      ref={containerRef}
      className="relative"
      style={{ marginLeft: index === 0 ? 0 : -12, zIndex: clicked ? 60 : hovered ? 50 : index }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={() => setHovered(false)}
    >
      {/* Avatar */}
      <button
        ref={btnRef}
        onClick={() => { setClicked(v => !v); setHovered(false); }}
        className={`w-11 h-11 rounded-full border-2 border-white overflow-hidden shadow-sm block
          transition-all duration-200 ease-out outline-none
          ring-2 ${roleRingColor[p.role]}
          ${hovered || clicked ? "scale-125 -translate-y-1 shadow-lg" : "scale-100"}`}
      >
        {p.photo
          ? <img src={p.photo} alt={p.name} className="w-full h-full object-cover" />
          : <div className={`w-full h-full flex items-center justify-center text-white text-[10px] font-bold ${bgColors[index % 6]}`}>
              {initials}
            </div>
        }
      </button>

      {/* Hover tooltip — fixed, never clipped */}
      {hovered && !clicked && (
        <div
          className="fixed pointer-events-none z-[9999]"
          style={{ top: tooltipPos.top, left: tooltipPos.left, transform: "translateX(-50%)" }}
        >
          <div className="relative bg-gray-800 text-white text-xs font-medium rounded-lg px-3 py-1.5 whitespace-nowrap shadow-xl">
            <div className="absolute -top-1.5 left-1/2 -translate-x-1/2 border-4 border-transparent border-b-gray-800" />
            {p.role}
          </div>
        </div>
      )}

      {/* Click popover — fixed, never clipped */}
      {clicked && (
        <div
          className="fixed z-[9999]"
          style={{ top: tooltipPos.top, left: tooltipPos.left, transform: "translateX(-50%)" }}
        >
          <div className="relative bg-white rounded-2xl shadow-2xl border border-gray-100 p-4 w-52
            animate-in fade-in zoom-in-95 duration-200">
            <div className="absolute -top-2 left-1/2 -translate-x-1/2 border-8 border-transparent border-b-white" />
            {/* Photo */}
            <div className="flex flex-col items-center mb-3">
              <div className={`w-16 h-16 rounded-full overflow-hidden ring-2 ${roleRingColor[p.role]} shadow mb-2`}>
                {p.photo
                  ? <img src={p.photo} alt={p.name} className="w-full h-full object-cover" />
                  : <div className={`w-full h-full flex items-center justify-center text-white font-bold text-lg ${bgColors[index % 6]}`}>
                      {initials}
                    </div>
                }
              </div>
              <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${roleColor[p.role]}`}>
                {p.role}
              </span>
              <p className="text-sm font-bold text-gray-800 mt-1 text-center">{p.name}</p>
            </div>
            {/* Info */}
            <div className="space-y-1.5 border-t border-gray-100 pt-3">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[10px] text-gray-400 uppercase tracking-wide">NIK</span>
                <span className="text-xs font-mono font-semibold text-gray-700">{p.nik || "—"}</span>
              </div>
              <div className="flex items-center justify-between gap-4">
                <span className="text-[10px] text-gray-400 uppercase tracking-wide">Telp</span>
                <span className="text-xs font-semibold text-gray-700">{p.telp || "—"}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Line Card ────────────────────────────────────────────────────────────────

function LineCard({
  line, onEditName, onToggleStatus, onAddPersonnel, onRemovePersonnel, onEditPersonnel,
}: {
  line: Line;
  onEditName: () => void;
  onToggleStatus: (val: boolean) => void;
  onAddPersonnel: () => void;
  onRemovePersonnel: (pid: string) => void;
  onEditPersonnel: (p: Personnel) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Personnel | null>(null);
  const isActive = line.status === "Active";

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
      {/* Header */}
      <div className="flex items-center gap-3 px-4 py-3">
        <div className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${isActive ? "bg-green-500" : "bg-gray-300"}`} />
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2">
            <span className="font-bold text-gray-800">{line.name}</span>
            <span className="text-xs text-gray-400 font-mono">{line.id}</span>
          </div>
          <p className="text-xs text-gray-400 mt-0.5">{line.personnel.length} personnel</p>
        </div>

        {/* Avatar Stack Preview */}
        {line.personnel.length > 0 && (
          <div className="flex items-center">
            {[...line.personnel]
              .sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role])
              .slice(0, 6)
              .map((p, i) => (
                <AvatarBubble key={p.id} p={p} index={i} />
              ))}
            {line.personnel.length > 6 && (
              <div className="w-11 h-11 rounded-full border-2 border-white bg-gray-100 flex items-center justify-center
                text-[10px] font-bold text-gray-500 shadow-sm"
                style={{ marginLeft: -12 }}
              >
                +{line.personnel.length - 6}
              </div>
            )}
          </div>
        )}

        <ToggleSwitch
          isSelected={isActive}
          onChange={onToggleStatus}
          label={`Toggle line ${line.name} status`}
        />

        <button onClick={onEditName} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 hover:text-indigo-600 transition">
          <Pencil size={15} />
        </button>
        <button onClick={() => setExpanded(!expanded)} className="p-2 hover:bg-gray-100 rounded-xl text-gray-400 transition">
          {expanded ? <ChevronUp size={15} /> : <ChevronDown size={15} />}
        </button>
      </div>

      {/* Personnel Panel */}
      {expanded && (
        <div className="border-t border-gray-100 px-5 py-4 bg-gray-50">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2 text-sm font-semibold text-gray-700">
              <Users size={14} /> Personnel
            </div>
            <button
              onClick={onAddPersonnel}
              className="flex items-center gap-1.5 text-xs font-medium text-indigo-600 bg-indigo-50 border border-indigo-200 px-3 py-1.5 rounded-xl hover:bg-indigo-100 transition"
            >
              <Plus size={12} /> Add Personnel
            </button>
          </div>

          {line.personnel.length === 0 ? (
            <p className="text-xs text-gray-400 text-center py-6">No personnel assigned yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {[...line.personnel].sort((a, b) => ROLE_ORDER[a.role] - ROLE_ORDER[b.role]).map(p => (
                <div key={p.id} className="bg-white rounded-xl border border-gray-100 group relative flex items-center gap-2.5 px-3 py-2.5 w-fit max-w-[260px]">
                  {/* Photo */}
                  <div className="w-10 h-10 rounded-full overflow-hidden border border-gray-200 flex-shrink-0">
                    {p.photo
                      ? <img src={p.photo} alt={p.name} className="w-full h-full object-cover" />
                      : <div className="w-full h-full bg-indigo-200 flex items-center justify-center text-indigo-700 font-bold text-xs">
                          {p.name.split(" ").map(w => w[0]).slice(0, 2).join("").toUpperCase()}
                        </div>
                    }
                  </div>
                  {/* Info */}
                  <div className="min-w-0">
                    <span className={`inline-block text-xs font-semibold px-1.5 py-0.5 rounded-md leading-tight ${roleColor[p.role]}`}>
                      {p.role}
                    </span>
                    <p className="text-sm font-semibold text-gray-800 whitespace-nowrap mt-0.5">{p.name}</p>
                    <p className="text-xs text-gray-400 mt-0.5 whitespace-nowrap">NIK: <span className="text-gray-600 font-mono">{p.nik}</span></p>
                    <p className="text-xs text-gray-400 whitespace-nowrap">Telp: <span className="text-gray-600">{p.telp}</span></p>
                  </div>
                  {/* Action buttons — visible on hover */}
                  <div className="absolute -top-2 -right-1 opacity-0 group-hover:opacity-100 flex gap-1 transition">
                    <button
                      onClick={() => onEditPersonnel(p)}
                      className="w-5 h-5 bg-indigo-500 rounded-full flex items-center justify-center text-white shadow hover:bg-indigo-600 transition"
                      title="Edit"
                    >
                      <Pencil size={9} />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(p)}
                      className="w-5 h-5 bg-red-500 rounded-full flex items-center justify-center text-white shadow hover:bg-red-600 transition"
                      title="Remove"
                    >
                      <X size={9} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirm Delete */}
      {confirmDelete && (
        <ConfirmDeleteDialog
          name={confirmDelete.name}
          onConfirm={() => { onRemovePersonnel(confirmDelete.id); setConfirmDelete(null); }}
          onCancel={() => setConfirmDelete(null)}
        />
      )}
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function LineManagement() {
  const [lines, setLines] = useState<Line[]>(initialLines);
  const [addLineOpen, setAddLineOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Line | null>(null);
  const [personnelTarget, setPersonnelTarget] = useState<string | null>(null);
  const [editPersonnel, setEditPersonnel] = useState<{ lineId: string; personnel: Personnel } | null>(null);


  function handleAddLine(name: string) {
    setLines(prev => [...prev, {
      id: `L-${String(prev.length + 1).padStart(3, "0")}`,
      name, status: "Active", personnel: [],
    }]);
  }

  function handleEditLine(id: string, name: string) {
    setLines(prev => prev.map(l => l.id === id ? { ...l, name } : l));
  }

  function handleToggleStatus(id: string) {
    setLines(prev => prev.map(l =>
      l.id === id ? { ...l, status: l.status === "Active" ? "Off" : "Active" } : l
    ));
  }

  function handleAddPersonnel(lineId: string, p: Omit<Personnel, "id">) {
    setLines(prev => prev.map(l =>
      l.id === lineId ? { ...l, personnel: [...l.personnel, { ...p, id: genId() }] } : l
    ));
  }

  function handleUpdatePersonnel(lineId: string, pid: string, p: Omit<Personnel, "id">) {
    setLines(prev => prev.map(l =>
      l.id === lineId
        ? { ...l, personnel: l.personnel.map(x => x.id === pid ? { ...p, id: pid } : x) }
        : l
    ));
  }

  function handleRemovePersonnel(lineId: string, pid: string) {
    setLines(prev => prev.map(l =>
      l.id === lineId ? { ...l, personnel: l.personnel.filter(p => p.id !== pid) } : l
    ));
  }

  const activeCount = lines.filter(l => l.status === "Active").length;
  const totalPersonnel = lines.reduce((acc, l) => acc + l.personnel.length, 0);

  return (    <div className="space-y-5">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-indigo-100 rounded-xl flex items-center justify-center">
            <GitBranch size={18} className="text-indigo-600" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-gray-800">Line Management</h1>
            <p className="text-sm text-gray-400">Assembly lines — Bag Manufacturing</p>
          </div>
        </div>
        <button
          onClick={() => setAddLineOpen(true)}
          className="flex items-center gap-2 bg-indigo-600 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-indigo-700 transition"
        >
          <Plus size={15} /> Add Line
        </button>
      </div>

      {/* Lines */}
      <div className="space-y-3">
        {lines.length === 0 && (
          <div className="bg-white rounded-2xl p-10 text-center text-gray-400 text-sm">No lines found.</div>
        )}
        {lines.map(line => (
          <LineCard
            key={line.id}
            line={line}
            onEditName={() => setEditTarget(line)}
            onToggleStatus={(_val) => handleToggleStatus(line.id)}
            onAddPersonnel={() => setPersonnelTarget(line.id)}
            onRemovePersonnel={pid => handleRemovePersonnel(line.id, pid)}
            onEditPersonnel={p => setEditPersonnel({ lineId: line.id, personnel: p })}
          />
        ))}
      </div>

      {/* Modals */}
      {addLineOpen && <LineModal onSave={handleAddLine} onClose={() => setAddLineOpen(false)} />}
      {editTarget && (
        <LineModal
          initial={editTarget}
          onSave={name => handleEditLine(editTarget.id, name)}
          onClose={() => setEditTarget(null)}
        />
      )}
      {personnelTarget && (
        <PersonnelModal
          onSave={p => handleAddPersonnel(personnelTarget, p)}
          onClose={() => setPersonnelTarget(null)}
        />
      )}
      {editPersonnel && (
        <PersonnelModal
          initial={editPersonnel.personnel}
          onSave={p => { handleUpdatePersonnel(editPersonnel.lineId, editPersonnel.personnel.id, p); setEditPersonnel(null); }}
          onClose={() => setEditPersonnel(null)}
        />
      )}
    </div>
  );
}
