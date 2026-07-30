"use client";

import { useState } from "react";
import type { Tour } from "@/lib/tours";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Play, Settings, Trash2, FileDown, BarChart3, Users, CheckCircle2, Eye, Download, Layers, Code2, Copy, ExternalLink } from "lucide-react";
import Link from "next/link";
import { deleteTour, exportTour } from "@/lib/tours";
import { toast } from "sonner";

export function TourCard({
  tour,
  onRefresh,
}: {
  tour: Tour;
  onRefresh?: () => void;
}) {
  const [showAnalytics, setShowAnalytics] = useState(false);
  const [showEmbed, setShowEmbed] = useState(false);

  const shareUrl = typeof window !== "undefined" ? `${window.location.origin}/play/${tour.id}` : `/play/${tour.id}`;
  const embedCode = `<iframe src="${shareUrl}" width="100%" height="650" frameborder="0" allowfullscreen style="border-radius: 12px; overflow: hidden;"></iframe>`;

  function handleDelete() {
    if (!confirm(`Delete "${tour.name}"?`)) return;
    deleteTour(tour.id);
    toast.success("Tour deleted");
    onRefresh?.();
  }

  function handleExport() {
    const json = exportTour(tour);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tour.name.replace(/\s+/g, "-").toLowerCase()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Tour exported");
  }

  function handleCopy(text: string, label: string) {
    navigator.clipboard.writeText(text);
    toast.success(`${label} copied to clipboard!`);
  }

  function handleExportLeads() {
    const leads = tour.analytics?.leads || [];
    if (leads.length === 0) {
      toast.error("No leads captured yet");
      return;
    }
    const headers = ["Email", "Name", "Company", "Submitted At"];
    const rows = leads.map((l) => [
      l.email,
      l.name || "",
      l.company || "",
      new Date(l.submittedAt).toLocaleString(),
    ]);
    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((e) => e.map(cell => `"${cell}"`).join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `${tour.name.replace(/\s+/g, "-").toLowerCase()}-leads.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Leads exported as CSV");
  }

  const views = tour.analytics?.views || 0;
  const completions = tour.analytics?.completions || 0;
  const leads = tour.analytics?.leads || [];
  const completionRate = views > 0 ? Math.round((completions / views) * 100) : 0;
  const coverScreenshot = tour.steps[0]?.screenshot;
  const isSandbox = tour.isSandboxDemo || tour.steps.some((s) => s.type === "sandbox");

  return (
    <div className="glass-card glass-card-hover rounded-2xl overflow-hidden flex flex-col justify-between group border-border/40">
      {/* Screenshot / Sandbox Cover Thumbnail */}
      <div className="relative aspect-video bg-black/40 overflow-hidden border-b border-border/30">
        {coverScreenshot ? (
          <img
            src={coverScreenshot}
            alt={tour.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center text-muted-foreground bg-gradient-to-tr from-violet-950/40 to-indigo-950/40 p-6 text-center">
            {isSandbox ? (
              <Code2 className="size-10 text-violet-400 mb-2 animate-pulse" />
            ) : (
              <Layers className="size-8 opacity-40 mb-2" />
            )}
            <span className="text-xs font-semibold text-violet-200">
              {isSandbox ? "Interactive HTML Sandbox" : "Product Walkthrough"}
            </span>
          </div>
        )}

        <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-transparent to-transparent opacity-80" />

        <div className="absolute top-3 left-3 flex items-center gap-1.5">
          <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-black/60 backdrop-blur border border-white/10 text-violet-300">
            {tour.steps.length} {tour.steps.length === 1 ? "Step" : "Steps"}
          </span>
          {isSandbox && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-violet-600/60 backdrop-blur border border-violet-400/40 text-white flex items-center gap-1">
              <Code2 className="size-3" /> Live Sandbox
            </span>
          )}
        </div>

        {tour.leadForm?.enabled && (
          <div className="absolute top-3 right-3">
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/20 backdrop-blur border border-emerald-500/40 text-emerald-300">
              Lead Gate ON
            </span>
          </div>
        )}
      </div>

      {/* Card Content Body */}
      <div className="p-5 space-y-3 flex-1 flex flex-col justify-between">
        <div>
          <h3 className="font-bold text-base text-zinc-900 truncate group-hover:text-violet-600 transition-colors">
            {tour.name}
          </h3>
          {tour.description && (
            <p className="text-xs text-muted-foreground line-clamp-2 mt-1 leading-relaxed">
              {tour.description}
            </p>
          )}
        </div>

        <div className="flex items-center justify-between text-[11px] text-muted-foreground pt-1">
          <div className="flex items-center gap-3">
            <span className="flex items-center gap-1 text-cyan-600 font-semibold">
              <Eye className="size-3" /> {views}
            </span>
            <span className="flex items-center gap-1 text-emerald-600 font-semibold">
              <Users className="size-3" /> {leads.length}
            </span>
          </div>
          <span>Updated {new Date(tour.updatedAt).toLocaleDateString()}</span>
        </div>

        {/* Action Controls Toolbar */}
        <div className="flex items-center gap-1.5 pt-3 border-t border-border/40">
          <Link
            href={`/editor/${tour.id}`}
            className="flex-1 inline-flex items-center justify-center gap-1 h-8 text-xs font-bold rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition-colors shadow-sm"
          >
            <Settings className="size-3.5" />
            Edit
          </Link>

          <Link
            href={`/play/${tour.id}`}
            className="flex-1 inline-flex items-center justify-center gap-1 h-8 text-xs font-bold rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 transition-colors"
          >
            <Play className="size-3.5 text-emerald-600" />
            {isSandbox ? "Test Sandbox" : "Play"}
          </Link>

          {/* Embed & Share Dialog */}
          <Dialog open={showEmbed} onOpenChange={setShowEmbed}>
            <DialogTrigger
              render={
                <Button size="icon" variant="outline" className="size-8 h-8 text-xs border-border/60 hover:bg-white/5" title="Embed & Share">
                  <Code2 className="size-3.5 text-violet-400" />
                </Button>
              }
            />
            <DialogContent className="glass-card max-w-lg border-violet-500/30">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-lg">
                  <Code2 className="size-5 text-violet-400" />
                  Embed & Share Tour — {tour.name}
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 py-2">
                <div>
                  <Label className="text-xs font-medium text-muted-foreground">HTML iFrame Embed Code</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      readOnly
                      value={embedCode}
                      className="h-9 text-xs bg-background/60 font-mono text-muted-foreground"
                    />
                    <Button
                      size="sm"
                      className="glow-btn h-9 text-xs px-3 font-semibold text-white shrink-0"
                      onClick={() => handleCopy(embedCode, "Embed code")}
                    >
                      <Copy className="size-3.5 mr-1" /> Copy Code
                    </Button>
                  </div>
                </div>

                <div>
                  <Label className="text-xs font-medium text-muted-foreground">Public Shareable Link</Label>
                  <div className="flex gap-2 mt-1">
                    <Input
                      readOnly
                      value={shareUrl}
                      className="h-9 text-xs bg-background/60 font-mono text-muted-foreground"
                    />
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-9 text-xs px-3 shrink-0 border-border/80"
                      onClick={() => handleCopy(shareUrl, "Share link")}
                    >
                      <Copy className="size-3.5 mr-1" /> Copy Link
                    </Button>
                    <a href={shareUrl} target="_blank" rel="noopener noreferrer">
                      <Button size="icon" variant="outline" className="size-9 h-9 border-border/80">
                        <ExternalLink className="size-3.5" />
                      </Button>
                    </a>
                  </div>
                </div>
              </div>
            </DialogContent>
          </Dialog>

          {/* Analytics Dialog */}
          <Dialog open={showAnalytics} onOpenChange={setShowAnalytics}>
            <DialogTrigger
              render={
                <Button size="icon" variant="outline" className="size-8 h-8 text-xs border-border/60 hover:bg-white/5" title="Analytics">
                  <BarChart3 className="size-3.5 text-cyan-400" />
                </Button>
              }
            />
            <DialogContent className="glass-card max-w-xl border-violet-500/30">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-lg">
                  <BarChart3 className="size-5 text-violet-400" />
                  Analytics & Leads — {tour.name}
                </DialogTitle>
              </DialogHeader>

              <div className="grid grid-cols-3 gap-3 py-3">
                <div className="p-4 border border-border/50 rounded-xl bg-card/40 text-center">
                  <div className="text-2xl font-black text-cyan-400">{views}</div>
                  <div className="text-xs text-muted-foreground flex items-center justify-center gap-1 mt-1">
                    <Eye className="size-3" /> Total Views
                  </div>
                </div>

                <div className="p-4 border border-border/50 rounded-xl bg-card/40 text-center">
                  <div className="text-2xl font-black text-amber-400">{completionRate}%</div>
                  <div className="text-xs text-muted-foreground flex items-center justify-center gap-1 mt-1">
                    <CheckCircle2 className="size-3" /> Completion Rate
                  </div>
                </div>

                <div className="p-4 border border-border/50 rounded-xl bg-card/40 text-center">
                  <div className="text-2xl font-black text-emerald-400">{leads.length}</div>
                  <div className="text-xs text-muted-foreground flex items-center justify-center gap-1 mt-1">
                    <Users className="size-3" /> Captured Leads
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Captured Contacts</h4>
                  {leads.length > 0 && (
                    <Button size="sm" variant="outline" onClick={handleExportLeads} className="h-7 text-xs border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10">
                      <Download className="size-3 mr-1" /> Export CSV
                    </Button>
                  )}
                </div>

                {leads.length === 0 ? (
                  <div className="text-center py-8 border border-dashed rounded-xl bg-card/20 text-muted-foreground text-xs">
                    No lead form responses recorded yet. Turn on Lead Capture in the Tour Editor to capture contacts!
                  </div>
                ) : (
                  <div className="max-h-48 overflow-y-auto border border-border/40 rounded-xl divide-y divide-border/40 bg-background/50">
                    {leads.map((l) => (
                      <div key={l.id} className="p-3 text-xs flex items-center justify-between">
                        <div>
                          <div className="font-semibold text-white">{l.email}</div>
                          {(l.name || l.company) && (
                            <div className="text-[11px] text-muted-foreground mt-0.5">
                              {[l.name, l.company].filter(Boolean).join(" · ")}
                            </div>
                          )}
                        </div>
                        <div className="text-[10px] text-muted-foreground">
                          {new Date(l.submittedAt).toLocaleDateString()}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>

          <Button size="icon" variant="outline" onClick={handleExport} className="size-8 h-8 text-xs border-border/60 hover:bg-white/5" title="Export JSON Backup">
            <FileDown className="size-3.5 text-muted-foreground" />
          </Button>

          <Button size="icon" variant="ghost" onClick={handleDelete} className="size-8 h-8 text-xs hover:bg-rose-500/10 hover:text-rose-400" title="Delete Tour">
            <Trash2 className="size-3.5" />
          </Button>
        </div>
      </div>
    </div>
  );
}
