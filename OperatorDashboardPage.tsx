import { useState, useMemo } from "react";
import { useNavigate, Link } from "react-router";
import {
  BarChart3, Car, Bike, Zap, Plus, RefreshCw, LogOut,
  X, ChevronRight, Layers, Settings, TrendingUp, Users,
  CheckCircle2, XCircle, Clock, Edit3, Eye, Save,
} from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { Badge } from "./badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "./dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./select";
import { toast } from "sonner";
import {
  mockParkingLots,
  mockParkingSlots,
  mockOperatorProfile,
  ParkingSlot,
  SlotStatus,
  SlotType,
} from "./mockData";

// ── Types ────────────────────────────────────────────────────
type ViewMode = "dashboard" | "slots";

const SLOT_STATUS_CONFIG: Record<SlotStatus, { label: string; color: string; bg: string; icon: React.ReactNode }> = {
  AVAILABLE: { label: "Available", color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 hover:bg-emerald-100 dark:hover:bg-emerald-900/50", icon: <CheckCircle2 className="w-3 h-3" /> },
  OCCUPIED:  { label: "Occupied",  color: "text-red-600 dark:text-red-400",     bg: "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800 hover:bg-red-100 dark:hover:bg-red-900/50",     icon: <XCircle className="w-3 h-3" /> },
  RESERVED:  { label: "Reserved",  color: "text-amber-600 dark:text-amber-400", bg: "bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50", icon: <Clock className="w-3 h-3" /> },
};

const SLOT_TYPE_ICON: Record<SlotType, React.ReactNode> = {
  CAR:  <Car className="w-3 h-3" />,
  BIKE: <Bike className="w-3 h-3" />,
  EV:   <Zap className="w-3 h-3" />,
};

// ── Main Component ───────────────────────────────────────────
export function OperatorDashboardPage() {
  const navigate = useNavigate();

  // Global slot state (in-memory, starts from mock data)
  const [allSlots, setAllSlots] = useState<ParkingSlot[]>(mockParkingSlots);

  // Managed lots
  const managedLots = useMemo(
    () => mockParkingLots.filter(l => mockOperatorProfile.managedLotIds.includes(l.id)),
    []
  );

  // View state
  const [viewMode, setViewMode] = useState<ViewMode>("dashboard");
  const [selectedLotId, setSelectedLotId] = useState<string | null>(null);

  // Add-slot dialog
  const [addDialogOpen, setAddDialogOpen] = useState(false);
  const [addLotId, setAddLotId] = useState<string>("");
  const [addCount, setAddCount] = useState<string>("10");
  const [addType, setAddType] = useState<SlotType>("CAR");

  // Slot filter
  const [slotFilter, setSlotFilter] = useState<SlotStatus | "ALL">("ALL");

  const selectedLot = managedLots.find(l => l.id === selectedLotId) ?? null;
  const lotSlots = allSlots.filter(s => s.lotId === selectedLotId);

  // Derived stats
  const stats = useMemo(() => {
    const total   = allSlots.filter(s => managedLots.some(l => l.id === s.lotId)).length;
    const avail   = allSlots.filter(s => managedLots.some(l => l.id === s.lotId) && s.status === "AVAILABLE").length;
    const occupied = total - avail;
    const revenue = managedLots.reduce((sum, l) => sum + l.pricePerHour * 3 * (l.totalSlots - l.availableSlots), 0);
    return { total, avail, occupied, revenue };
  }, [allSlots, managedLots]);

  // ── Handlers ────────────────────────────────────────────────
  const handleSignOut = () => {
    sessionStorage.removeItem("operatorDemo");
    toast.success("Signed out from operator portal.");
    navigate("/operator/login");
  };

  const toggleSlotStatus = (slotId: string) => {
    setAllSlots(prev => prev.map(s => {
      if (s.id !== slotId) return s;
      const next: SlotStatus = s.status === "AVAILABLE" ? "OCCUPIED" : s.status === "OCCUPIED" ? "RESERVED" : "AVAILABLE";
      return { ...s, status: next };
    }));
  };

  const bulkUpdate = (status: SlotStatus) => {
    setAllSlots(prev => prev.map(s => s.lotId === selectedLotId ? { ...s, status } : s));
    toast.success(`All slots in ${selectedLot?.name} marked as ${status.toLowerCase()}.`);
  };

  const handleAddSlots = () => {
    const count = parseInt(addCount, 10);
    if (!addLotId) { toast.error("Please select a parking lot."); return; }
    if (isNaN(count) || count < 1 || count > 200) { toast.error("Enter a count between 1 and 200."); return; }

    const existingInLot = allSlots.filter(s => s.lotId === addLotId);
    const newSlots: ParkingSlot[] = Array.from({ length: count }, (_, i) => {
      const idx = existingInLot.length + i + 1;
      return {
        id: `${addLotId}-slot-${Date.now()}-${i}`,
        lotId: addLotId,
        slotNumber: `${String.fromCharCode(65 + Math.floor((idx - 1) / 20))}${((idx - 1) % 20) + 1}`,
        type: addType,
        status: "AVAILABLE" as SlotStatus,
        floor: Math.floor((idx - 1) / 50) + 1,
      };
    });

    setAllSlots(prev => [...prev, ...newSlots]);
    const lot = managedLots.find(l => l.id === addLotId);
    toast.success(`Added ${count} ${addType} slots to ${lot?.name}.`);
    setAddDialogOpen(false);
    setAddCount("10");
  };

  const filteredSlots = slotFilter === "ALL" ? lotSlots : lotSlots.filter(s => s.status === slotFilter);

  const getLotStats = (lotId: string) => {
    const slots = allSlots.filter(s => s.lotId === lotId);
    const avail = slots.filter(s => s.status === "AVAILABLE").length;
    return { total: slots.length, avail, occupied: slots.length - avail };
  };

  // ── Render ───────────────────────────────────────────────────
  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      {/* ── Header ── */}
      <header className="sticky top-0 z-40 bg-white dark:bg-slate-900 border-b border-border shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-slate-900 dark:bg-white flex items-center justify-center">
                <span className="text-white dark:text-slate-900 font-bold text-sm">P</span>
              </div>
            </Link>
            <div className="hidden sm:block">
              <p className="text-sm font-semibold leading-tight">ParkAssist</p>
              <p className="text-xs text-muted-foreground leading-tight">Operator Portal</p>
            </div>
            <Badge variant="outline" className="hidden sm:flex border-blue-300 text-blue-600 dark:border-blue-700 dark:text-blue-400 text-xs">
              {mockOperatorProfile.name}
            </Badge>
          </div>

          <div className="flex items-center gap-2">
            {viewMode === "slots" && (
              <Button variant="outline" size="sm" onClick={() => setViewMode("dashboard")}>
                ← Dashboard
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              className="gap-2"
              onClick={() => setAddDialogOpen(true)}
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:block">Add Slots</span>
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="gap-2 text-muted-foreground hover:text-destructive"
              onClick={handleSignOut}
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:block">Sign Out</span>
            </Button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">

        {/* ── Dashboard View ── */}
        {viewMode === "dashboard" && (
          <>
            {/* Page title */}
            <div>
              <h1 className="text-2xl font-bold">Operator Dashboard</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Managing {managedLots.length} lots · {allSlots.filter(s => managedLots.some(l => l.id === s.lotId)).length} total slots
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {[
                { label: "Total Slots",     value: stats.total,    icon: <Layers className="w-5 h-5" />,    color: "text-blue-600 dark:text-blue-400",    bg: "bg-blue-50 dark:bg-blue-950/40" },
                { label: "Available",       value: stats.avail,    icon: <CheckCircle2 className="w-5 h-5" />, color: "text-emerald-600 dark:text-emerald-400", bg: "bg-emerald-50 dark:bg-emerald-950/40" },
                { label: "Occupied",        value: stats.occupied, icon: <XCircle className="w-5 h-5" />,   color: "text-red-600 dark:text-red-400",      bg: "bg-red-50 dark:bg-red-950/40" },
                { label: "Est. Revenue",    value: `₹${stats.revenue.toLocaleString("en-IN")}`, icon: <TrendingUp className="w-5 h-5" />, color: "text-purple-600 dark:text-purple-400", bg: "bg-purple-50 dark:bg-purple-950/40" },
              ].map((card) => (
                <div key={card.label} className="bg-white dark:bg-slate-900 rounded-2xl border border-border p-5 flex items-start gap-4">
                  <div className={`w-11 h-11 rounded-xl ${card.bg} flex items-center justify-center flex-shrink-0 ${card.color}`}>
                    {card.icon}
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground font-medium uppercase tracking-wide">{card.label}</p>
                    <p className="text-2xl font-bold mt-0.5">{card.value}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Lots Table */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl border border-border overflow-hidden">
              <div className="flex items-center justify-between px-6 py-4 border-b border-border">
                <div className="flex items-center gap-2">
                  <BarChart3 className="w-5 h-5 text-primary" />
                  <h2 className="font-semibold">My Parking Lots</h2>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={() => setAddDialogOpen(true)}
                >
                  <Plus className="w-4 h-4" /> Add Slots
                </Button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-800/50 text-left">
                      <th className="px-6 py-3 font-medium text-muted-foreground">Lot Name</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Total</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Available</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Occupied</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Occupancy</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Rate</th>
                      <th className="px-4 py-3 font-medium text-muted-foreground">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border">
                    {managedLots.map((lot) => {
                      const s = getLotStats(lot.id);
                      const occupancyPct = s.total > 0 ? Math.round((s.occupied / s.total) * 100) : 0;
                      const occupancyColor =
                        occupancyPct >= 90 ? "bg-red-500" :
                        occupancyPct >= 60 ? "bg-amber-400" : "bg-emerald-500";
                      return (
                        <tr key={lot.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="px-6 py-4">
                            <p className="font-medium">{lot.name}</p>
                            <p className="text-xs text-muted-foreground mt-0.5">{lot.address}</p>
                          </td>
                          <td className="px-4 py-4 font-mono text-sm">{s.total}</td>
                          <td className="px-4 py-4">
                            <span className="text-emerald-600 dark:text-emerald-400 font-mono font-semibold">{s.avail}</span>
                          </td>
                          <td className="px-4 py-4">
                            <span className="text-red-500 font-mono font-semibold">{s.occupied}</span>
                          </td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <div className="w-20 h-2 rounded-full bg-slate-200 dark:bg-slate-700 overflow-hidden">
                                <div className={`h-full ${occupancyColor} rounded-full transition-all`} style={{ width: `${occupancyPct}%` }} />
                              </div>
                              <span className="text-xs font-medium">{occupancyPct}%</span>
                            </div>
                          </td>
                          <td className="px-4 py-4 text-muted-foreground">₹{lot.pricePerHour}/hr</td>
                          <td className="px-4 py-4">
                            <div className="flex items-center gap-2">
                              <Button
                                size="sm"
                                variant="outline"
                                className="h-8 gap-1 text-xs"
                                onClick={() => {
                                  setSelectedLotId(lot.id);
                                  setSlotFilter("ALL");
                                  setViewMode("slots");
                                }}
                              >
                                <Eye className="w-3 h-3" /> Slots
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {/* ── Slot Grid View ── */}
        {viewMode === "slots" && selectedLot && (
          <>
            {/* Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h1 className="text-xl font-bold">{selectedLot.name}</h1>
                <p className="text-muted-foreground text-sm">{selectedLot.address}</p>
              </div>
              <div className="flex flex-wrap gap-2">
                <Button size="sm" variant="outline" className="gap-1 border-emerald-300 text-emerald-700 dark:text-emerald-400 dark:border-emerald-700 hover:bg-emerald-50 dark:hover:bg-emerald-950" onClick={() => bulkUpdate("AVAILABLE")}>
                  <CheckCircle2 className="w-4 h-4" /> All Available
                </Button>
                <Button size="sm" variant="outline" className="gap-1 border-red-300 text-red-600 dark:text-red-400 dark:border-red-700 hover:bg-red-50 dark:hover:bg-red-950" onClick={() => bulkUpdate("OCCUPIED")}>
                  <XCircle className="w-4 h-4" /> All Occupied
                </Button>
                <Button size="sm" className="gap-1" onClick={() => setAddDialogOpen(true)}>
                  <Plus className="w-4 h-4" /> Add Slots
                </Button>
              </div>
            </div>

            {/* Slot stats strip */}
            <div className="grid grid-cols-3 gap-3">
              {(["AVAILABLE", "OCCUPIED", "RESERVED"] as SlotStatus[]).map(status => {
                const cfg = SLOT_STATUS_CONFIG[status];
                const count = lotSlots.filter(s => s.status === status).length;
                return (
                  <button
                    key={status}
                    onClick={() => setSlotFilter(prev => prev === status ? "ALL" : status)}
                    className={`rounded-xl border p-3 text-left transition-all ${cfg.bg} ${slotFilter === status ? "ring-2 ring-primary" : ""}`}
                  >
                    <p className={`text-2xl font-bold ${cfg.color}`}>{count}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">{cfg.label}</p>
                  </button>
                );
              })}
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2">
              {(["ALL", "AVAILABLE", "OCCUPIED", "RESERVED"] as const).map(f => (
                <button
                  key={f}
                  onClick={() => setSlotFilter(f)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                    slotFilter === f
                      ? "bg-primary text-primary-foreground border-primary"
                      : "border-border text-muted-foreground hover:border-primary/50 hover:text-foreground"
                  }`}
                >
                  {f === "ALL" ? `All (${lotSlots.length})` : `${f.charAt(0) + f.slice(1).toLowerCase()} (${lotSlots.filter(s => s.status === f).length})`}
                </button>
              ))}
            </div>

            {/* Slot Grid */}
            <div className="grid grid-cols-5 sm:grid-cols-8 md:grid-cols-10 lg:grid-cols-12 xl:grid-cols-15 gap-2">
              {filteredSlots.map(slot => {
                const cfg = SLOT_STATUS_CONFIG[slot.status];
                return (
                  <button
                    key={slot.id}
                    onClick={() => {
                      toggleSlotStatus(slot.id);
                      toast.success(`Slot ${slot.slotNumber} → ${slot.status === "AVAILABLE" ? "Occupied" : slot.status === "OCCUPIED" ? "Reserved" : "Available"}`, { duration: 1500 });
                    }}
                    title={`${slot.slotNumber} · ${slot.type} · ${slot.status} · Floor ${slot.floor}`}
                    className={`relative rounded-lg border p-2 flex flex-col items-center gap-1 cursor-pointer transition-all ${cfg.bg}`}
                  >
                    <div className={`${cfg.color} flex items-center gap-0.5`}>
                      {SLOT_TYPE_ICON[slot.type]}
                    </div>
                    <span className={`text-[10px] font-bold leading-none ${cfg.color}`}>{slot.slotNumber}</span>
                    <div className={`w-1.5 h-1.5 rounded-full ${slot.status === "AVAILABLE" ? "bg-emerald-500" : slot.status === "OCCUPIED" ? "bg-red-500" : "bg-amber-400"}`} />
                  </button>
                );
              })}
            </div>

            {filteredSlots.length === 0 && (
              <div className="text-center py-16 text-muted-foreground">
                <Layers className="w-10 h-10 mx-auto mb-3 opacity-30" />
                <p className="font-medium">No slots match this filter</p>
                <Button variant="link" onClick={() => setSlotFilter("ALL")}>Show all slots</Button>
              </div>
            )}

            {/* Legend */}
            <div className="flex flex-wrap gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> Available — click to toggle</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-red-500 inline-block" /> Occupied</span>
              <span className="flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-400 inline-block" /> Reserved</span>
              <span className="flex items-center gap-1"><Car className="w-3 h-3" /> Car &nbsp;·&nbsp; <Bike className="w-3 h-3" /> Bike &nbsp;·&nbsp; <Zap className="w-3 h-3" /> EV</span>
            </div>
          </>
        )}
      </main>

      {/* ── Add Slots Dialog ── */}
      <Dialog open={addDialogOpen} onOpenChange={setAddDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Plus className="w-5 h-5 text-primary" />
              Add Empty Parking Slots
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Lot selector */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Parking Lot</label>
              <Select
                value={addLotId}
                onValueChange={setAddLotId}
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Select a parking lot" />
                </SelectTrigger>
                <SelectContent>
                  {managedLots.map(l => (
                    <SelectItem key={l.id} value={l.id}>
                      {l.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Number of slots */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Number of Slots to Add</label>
              <Input
                type="number"
                min={1}
                max={200}
                className="h-11"
                placeholder="e.g. 20"
                value={addCount}
                onChange={e => setAddCount(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">Enter between 1 and 200 slots.</p>
            </div>

            {/* Slot type */}
            <div className="space-y-2">
              <label className="text-sm font-medium">Slot Type</label>
              <div className="flex gap-2">
                {(["CAR", "BIKE", "EV"] as SlotType[]).map(type => (
                  <button
                    key={type}
                    onClick={() => setAddType(type)}
                    className={`flex-1 flex flex-col items-center gap-1.5 p-3 rounded-xl border text-sm font-medium transition-all ${
                      addType === type
                        ? "border-primary bg-primary/10 text-primary"
                        : "border-border text-muted-foreground hover:border-primary/40"
                    }`}
                  >
                    {type === "CAR" && <Car className="w-5 h-5" />}
                    {type === "BIKE" && <Bike className="w-5 h-5" />}
                    {type === "EV" && <Zap className="w-5 h-5" />}
                    {type}
                  </button>
                ))}
              </div>
            </div>

            {/* Preview */}
            {addLotId && (
              <div className="rounded-xl bg-slate-50 dark:bg-slate-800/50 p-3 text-sm flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-500 mt-0.5 flex-shrink-0" />
                <p className="text-muted-foreground">
                  Will add <strong className="text-foreground">{addCount || "?"} {addType}</strong> slots as{" "}
                  <strong className="text-emerald-600 dark:text-emerald-400">Available</strong> to{" "}
                  <strong className="text-foreground">{managedLots.find(l => l.id === addLotId)?.name}</strong>.
                </p>
              </div>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-2">
            <Button variant="outline" onClick={() => setAddDialogOpen(false)}>Cancel</Button>
            <Button onClick={handleAddSlots} className="gap-2">
              <Plus className="w-4 h-4" /> Add Slots
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
