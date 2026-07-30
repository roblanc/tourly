"use client";

import { useState, useCallback, useEffect, useRef } from "react";
import { Tour, getTours, createTour, importTour } from "@/lib/tours";
import { useAuth } from "@/lib/auth";
import { TourCard } from "@/components/tour-card";
import { LeadsDrawer } from "@/components/leads-drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import {
  Plus,
  Play,
  FileUp,
  Sparkles,
  Search,
  Layers,
  Eye,
  Users,
  TrendingUp,
  Compass,
  Code2,
  LogOut,
  User as UserIcon,
  LayoutDashboard,
  BarChart3,
  ShieldCheck,
  Zap,
  ArrowRight,
  Download
} from "lucide-react";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const [tours, setTours] = useState<Tour[]>([]);
  const [open, setOpen] = useState(false);
  const [leadsOpen, setLeadsOpen] = useState(false);
  const [filterType, setFilterType] = useState<"all" | "guided" | "sandbox">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [isSandboxMode, setIsSandboxMode] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  const refresh = useCallback(() => {
    setTours(getTours());
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  function handleCreate(sandbox = false) {
    if (!name.trim()) return;
    const tour = createTour(name.trim(), description.trim(), sandbox);
    setOpen(false);
    setName("");
    setDescription("");
    setIsSandboxMode(false);
    toast.success(sandbox ? "Interactive Sandbox created" : "Guided Tour created");
    router.push(`/editor/${tour.id}`);
  }

  function handleImportFile(file: File) {
    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result as string;
      const imported = importTour(text);
      if (imported) {
        toast.success(`Imported "${imported.name}"`);
        refresh();
      } else {
        toast.error("Invalid tour JSON format");
      }
    };
    reader.readAsText(file);
  }

  const filteredTours = tours.filter((t) => {
    const matchesSearch =
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.description && t.description.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;
    if (filterType === "sandbox") return t.isSandboxDemo || t.steps.some((s) => s.type === "sandbox");
    if (filterType === "guided") return !t.isSandboxDemo && !t.steps.some((s) => s.type === "sandbox");
    return true;
  });

  const totalViews = tours.reduce((acc, t) => acc + (t.analytics?.views || 0), 0);
  const totalLeads = tours.reduce((acc, t) => acc + (t.analytics?.leads?.length || 0), 0);
  const totalCompletions = tours.reduce((acc, t) => acc + (t.analytics?.completions || 0), 0);
  const avgCompletionRate =
    totalViews > 0 ? Math.round((totalCompletions / totalViews) * 100) : 0;

  return (
    <div className="min-h-screen bg-slate-50 text-zinc-900 flex flex-col font-sans">
      {/* Top Navigation */}
      <header className="border-b border-zinc-200 bg-white sticky top-0 z-40 shadow-xs">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="size-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white">
                <Compass className="size-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-zinc-900">
                Tourly <span className="text-emerald-600 font-bold text-xs">WORKSPACE</span>
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-3">
            <input
              ref={fileInputRef}
              type="file"
              accept=".json"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleImportFile(file);
                e.target.value = "";
              }}
            />

            <Button
              variant="outline"
              size="sm"
              onClick={() => setLeadsOpen(true)}
              className="h-9 px-3.5 text-xs font-semibold border-emerald-200 text-emerald-800 bg-emerald-50/60 hover:bg-emerald-100/80"
            >
              <Users className="size-3.5 mr-1.5 text-emerald-600" />
              Prospect Leads ({totalLeads})
            </Button>

            <Button
              variant="outline"
              size="sm"
              onClick={() => fileInputRef.current?.click()}
              className="h-9 px-3.5 text-xs font-semibold border-zinc-200 text-zinc-700 hover:bg-zinc-100"
            >
              <FileUp className="size-3.5 mr-1.5 text-emerald-600" />
              Import JSON
            </Button>

            <Dialog open={open} onOpenChange={setOpen}>
              <DialogTrigger
                render={
                  <Button size="sm" className="h-9 px-4 text-xs font-bold text-white bg-emerald-600 hover:bg-emerald-700 shadow-md shadow-emerald-600/20">
                    <Plus className="size-4 mr-1.5" />
                    New Demo Tour
                  </Button>
                }
              />
              <DialogContent className="max-w-md bg-white border-zinc-200 rounded-2xl">
                <DialogHeader>
                  <DialogTitle className="text-lg font-extrabold">Create New Product Experience</DialogTitle>
                </DialogHeader>
                <div className="space-y-4 pt-2">
                  <div>
                    <Label className="text-xs font-bold text-zinc-700">Title</Label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Acme SaaS Onboarding & Feature Reveal"
                      className="mt-1 text-xs"
                      autoFocus
                    />
                  </div>
                  <div>
                    <Label className="text-xs font-bold text-zinc-700">Description (Optional)</Label>
                    <Input
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      placeholder="What key workflows does this demo highlight?"
                      className="mt-1 text-xs"
                    />
                  </div>

                  <div className="p-3 border border-zinc-200 rounded-xl bg-zinc-50 space-y-2">
                    <div className="text-xs font-bold text-zinc-800 flex items-center justify-between">
                      <span>Experience Type</span>
                      <span className="text-[10px] text-emerald-700 font-bold uppercase">
                        {isSandboxMode ? "Interactive Sandbox" : "Guided Screenshots"}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => setIsSandboxMode(false)}
                        className={`p-2 rounded-lg border text-left font-bold transition-colors ${
                          !isSandboxMode ? "bg-emerald-600 text-white border-emerald-600" : "bg-white border-zinc-200 text-zinc-700"
                        }`}
                      >
                        📸 Guided Tour
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsSandboxMode(true)}
                        className={`p-2 rounded-lg border text-left font-bold transition-colors ${
                          isSandboxMode ? "bg-emerald-600 text-white border-emerald-600" : "bg-white border-zinc-200 text-zinc-700"
                        }`}
                      >
                        ⚡ Live Sandbox
                      </button>
                    </div>
                  </div>

                  <Button className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs mt-2" onClick={() => handleCreate(isSandboxMode)}>
                    Initialize Tour Editor ➔
                  </Button>
                </div>
              </DialogContent>
            </Dialog>

            {/* User Profile Badge / Logout */}
            <div className="flex items-center gap-2 pl-2 border-l border-zinc-200">
              <div className="size-8 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 font-bold text-xs flex items-center justify-center">
                {user?.name ? user.name[0] : "A"}
              </div>
              <div className="hidden sm:block text-left">
                <div className="text-xs font-bold text-zinc-900">{user?.name || "Guest Creator"}</div>
                <div className="text-[10px] text-emerald-600 font-semibold">{user?.plan || "Pro"} Plan</div>
              </div>
              <button
                onClick={logout}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-zinc-100 transition-colors"
                title="Log Out"
              >
                <LogOut className="size-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Workspace Content */}
      <main className="max-w-7xl mx-auto px-6 py-8 flex-1 w-full space-y-8">
        {/* KPI Stats Bar (Clicking Leads opens LeadsDrawer) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white border border-zinc-200 p-4 rounded-2xl flex items-center justify-between shadow-xs">
            <div>
              <p className="text-xs text-zinc-500 font-semibold">Total Product Demos</p>
              <p className="text-2xl font-black text-zinc-900 mt-1">{tours.length}</p>
            </div>
            <div className="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <Layers className="size-5" />
            </div>
          </div>

          <div className="bg-white border border-zinc-200 p-4 rounded-2xl flex items-center justify-between shadow-xs">
            <div>
              <p className="text-xs text-zinc-500 font-semibold">Unique Viewer Views</p>
              <p className="text-2xl font-black text-zinc-900 mt-1">{totalViews}</p>
            </div>
            <div className="size-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
              <Eye className="size-5" />
            </div>
          </div>

          <button
            onClick={() => setLeadsOpen(true)}
            className="bg-white hover:bg-emerald-50/50 border border-zinc-200 hover:border-emerald-300 p-4 rounded-2xl flex items-center justify-between shadow-xs text-left transition-all group cursor-pointer"
          >
            <div>
              <p className="text-xs text-zinc-500 font-semibold group-hover:text-emerald-700">Leads & Prospects</p>
              <p className="text-2xl font-black text-zinc-900 mt-1 group-hover:text-emerald-600 flex items-center gap-1.5">
                {totalLeads} <span className="text-[10px] font-bold text-emerald-600 bg-emerald-100 px-2 py-0.5 rounded-full">Export CSV ➔</span>
              </p>
            </div>
            <div className="size-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center group-hover:scale-110 transition-transform">
              <Users className="size-5" />
            </div>
          </button>

          <div className="bg-white border border-zinc-200 p-4 rounded-2xl flex items-center justify-between shadow-xs">
            <div>
              <p className="text-xs text-zinc-500 font-semibold">Completion Rate</p>
              <p className="text-2xl font-black text-emerald-600 mt-1">{avgCompletionRate}%</p>
            </div>
            <div className="size-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
              <TrendingUp className="size-5" />
            </div>
          </div>
        </div>

        {/* Filter Tabs & Search */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-zinc-200 pb-4">
          <div className="flex items-center gap-2 bg-white border border-zinc-200 p-1 rounded-xl shadow-xs">
            <button
              onClick={() => setFilterType("all")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterType === "all" ? "bg-emerald-600 text-white shadow-xs" : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              All Demos ({tours.length})
            </button>
            <button
              onClick={() => setFilterType("guided")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterType === "guided" ? "bg-emerald-600 text-white shadow-xs" : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Guided Walkthroughs
            </button>
            <button
              onClick={() => setFilterType("sandbox")}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${
                filterType === "sandbox" ? "bg-emerald-600 text-white shadow-xs" : "text-zinc-600 hover:text-zinc-900"
              }`}
            >
              Live Sandboxes
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="size-3.5 absolute left-3 top-2.5 text-zinc-400" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search demos by title..."
              className="pl-9 h-8 text-xs bg-white border-zinc-200"
            />
          </div>
        </div>

        {/* Tour Cards Grid */}
        {filteredTours.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredTours.map((t) => (
              <TourCard key={t.id} tour={t} onRefresh={refresh} />
            ))}
          </div>
        ) : (
          <div className="text-center py-16 bg-white border border-zinc-200 rounded-3xl space-y-4">
            <div className="size-12 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
              <Sparkles className="size-6" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-zinc-900">No Product Demos Found</h3>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto mt-1">
                Create your first guided walkthrough or live HTML sandbox demo to share with prospects!
              </p>
            </div>
            <Button onClick={() => setOpen(true)} className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs px-5">
              <Plus className="size-4 mr-1.5" /> Create First Demo
            </Button>
          </div>
        )}
      </main>

      {/* Leads Drawer */}
      <LeadsDrawer open={leadsOpen} onOpenChange={setLeadsOpen} tours={tours} />
    </div>
  );
}
