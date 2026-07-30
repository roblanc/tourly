"use client";

import { useState } from "react";
import { Tour, LeadSubmission } from "@/lib/tours";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Download, Search, Users, Mail, Building, Calendar, Copy, Check, Filter, Database, FileSpreadsheet } from "lucide-react";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tours: Tour[];
}

export function LeadsDrawer({ open, onOpenChange, tours }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTourId, setSelectedTourId] = useState<string>("all");
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Aggregate all leads across tours
  const allLeads: Array<LeadSubmission & { tourName: string; tourId: string }> = [];

  tours.forEach((t) => {
    if (t.analytics?.leads) {
      t.analytics.leads.forEach((l) => {
        allLeads.push({
          ...l,
          tourName: t.name,
          tourId: t.id,
        });
      });
    }
  });

  // Filter leads
  const filteredLeads = allLeads.filter((l) => {
    const matchesTour = selectedTourId === "all" || l.tourId === selectedTourId;
    const q = searchQuery.toLowerCase();
    const matchesQuery =
      !q ||
      l.email.toLowerCase().includes(q) ||
      (l.name && l.name.toLowerCase().includes(q)) ||
      (l.company && l.company.toLowerCase().includes(q)) ||
      l.tourName.toLowerCase().includes(q);

    return matchesTour && matchesQuery;
  });

  // Export CSV
  function exportCSV() {
    if (filteredLeads.length === 0) {
      toast.error("No leads available to export");
      return;
    }

    const headers = ["Email", "Name", "Company", "Demo Tour Title", "Submitted Date"];
    const rows = filteredLeads.map((l) => [
      `"${l.email}"`,
      `"${l.name || ""}"`,
      `"${l.company || ""}"`,
      `"${l.tourName}"`,
      `"${new Date(l.submittedAt).toLocaleString()}"`,
    ]);

    const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `tourly_leads_export_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Exported ${filteredLeads.length} leads to CSV!`);
  }

  // Export JSON
  function exportJSON() {
    if (filteredLeads.length === 0) {
      toast.error("No leads available to export");
      return;
    }

    const jsonContent = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(filteredLeads, null, 2));
    const link = document.createElement("a");
    link.setAttribute("href", jsonContent);
    link.setAttribute("download", `tourly_leads_export_${Date.now()}.json`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast.success(`Exported ${filteredLeads.length} leads to JSON!`);
  }

  function handleCopyWebhook() {
    const payload = JSON.stringify(filteredLeads, null, 2);
    navigator.clipboard.writeText(payload);
    setCopiedWebhook(true);
    toast.success("Webhook payload copied to clipboard!");
    setTimeout(() => setCopiedWebhook(false), 2000);
  }

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full sm:max-w-2xl bg-white p-6 overflow-y-auto font-sans">
        <SheetHeader className="space-y-1 text-left border-b border-zinc-200 pb-4">
          <div className="flex items-center gap-2">
            <div className="size-8 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
              <Users className="size-4" />
            </div>
            <div>
              <SheetTitle className="text-xl font-extrabold text-zinc-900">Prospect Leads & Analytics</SheetTitle>
              <SheetDescription className="text-xs text-zinc-500">
                Track leads captured by tour gates & export to CRM (HubSpot, Salesforce, Marketo).
              </SheetDescription>
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3">
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-xl border border-emerald-200">
              <span>Total Captured Leads:</span>
              <span className="text-emerald-700 font-extrabold text-sm">{filteredLeads.length}</span>
            </div>

            <div className="flex items-center gap-2">
              <Button size="sm" onClick={exportCSV} className="h-8 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xs">
                <FileSpreadsheet className="size-3.5 mr-1" /> Export CSV
              </Button>
              <Button size="sm" onClick={exportJSON} variant="outline" className="h-8 text-xs font-bold border-zinc-300">
                <Database className="size-3.5 mr-1 text-emerald-600" /> JSON
              </Button>
              <Button size="sm" onClick={handleCopyWebhook} variant="ghost" className="h-8 text-xs font-bold text-zinc-600">
                {copiedWebhook ? <Check className="size-3.5 text-emerald-600" /> : <Copy className="size-3.5" />}
              </Button>
            </div>
          </div>
        </SheetHeader>

        {/* Filters */}
        <div className="py-4 space-y-3">
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative w-full sm:flex-1">
              <Search className="size-3.5 absolute left-3 top-2.5 text-zinc-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search leads by email, name, company..."
                className="pl-9 h-8 text-xs bg-zinc-50 border-zinc-200"
              />
            </div>

            <select
              value={selectedTourId}
              onChange={(e) => setSelectedTourId(e.target.value)}
              className="h-8 text-xs font-bold bg-white border border-zinc-200 rounded-lg px-2 text-zinc-700 w-full sm:w-auto"
            >
              <option value="all">All Demo Tours</option>
              {tours.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.name}
                </option>
              ))}
            </select>
          </div>

          {/* Lead Table */}
          {filteredLeads.length > 0 ? (
            <div className="border border-zinc-200 rounded-2xl overflow-hidden bg-white shadow-xs">
              <div className="max-h-[500px] overflow-y-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-zinc-50 border-b border-zinc-200 text-zinc-500 font-bold sticky top-0">
                    <tr>
                      <th className="p-3">Prospect</th>
                      <th className="p-3">Company</th>
                      <th className="p-3">Demo Tour</th>
                      <th className="p-3">Submitted At</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100">
                    {filteredLeads.map((lead) => (
                      <tr key={lead.id} className="hover:bg-zinc-50/80 transition-colors">
                        <td className="p-3">
                          <div className="font-bold text-zinc-900 flex items-center gap-1.5">
                            <Mail className="size-3.5 text-emerald-600 shrink-0" />
                            <span>{lead.email}</span>
                          </div>
                          {lead.name && <div className="text-[10px] text-zinc-500 font-medium pl-5">{lead.name}</div>}
                        </td>
                        <td className="p-3 text-zinc-700 font-medium">
                          {lead.company ? (
                            <span className="inline-flex items-center gap-1">
                              <Building className="size-3 text-zinc-400" /> {lead.company}
                            </span>
                          ) : (
                            <span className="text-zinc-400">—</span>
                          )}
                        </td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-800 text-[10px] font-bold border border-emerald-200">
                            {lead.tourName}
                          </span>
                        </td>
                        <td className="p-3 text-[11px] text-zinc-500 font-mono">
                          {new Date(lead.submittedAt).toLocaleDateString()} {new Date(lead.submittedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <div className="text-center py-12 border border-zinc-200 rounded-2xl bg-zinc-50 space-y-2">
              <Users className="size-8 text-zinc-400 mx-auto" />
              <p className="text-xs font-bold text-zinc-700">No Leads Captured Yet</p>
              <p className="text-[11px] text-zinc-500 max-w-xs mx-auto">
                Enable Lead Forms in the Tour Editor to capture viewer emails before or during the product tour.
              </p>
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
