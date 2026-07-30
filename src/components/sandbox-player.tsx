"use client";

import { useState } from "react";
import type { SandboxConfig } from "@/lib/tours";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Plus, Check, Sparkles, TrendingUp, Users, DollarSign, Calculator, Settings, Edit3 } from "lucide-react";

interface Props {
  config?: SandboxConfig;
  readOnly?: boolean;
}

export function SandboxPlayer({ config, readOnly = false }: Props) {
  const template = config?.template || "crm_pipeline";

  if (template === "pricing_calculator") {
    return <PricingCalculatorSandbox config={config} />;
  }

  if (template === "saas_dashboard") {
    return <SaaSMetricsSandbox config={config} />;
  }

  return <CRMPipelineSandbox config={config} />;
}

// 1. CRM Pipeline Interactive Sandbox (Light Mode)
function CRMPipelineSandbox({ config }: { config?: SandboxConfig }) {
  const [companyName, setCompanyName] = useState(config?.variables?.companyName || "Acme Corp");
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [deals, setDeals] = useState([
    { id: "1", name: `${companyName} Expansion`, value: 45000, stage: "Qualified", priority: "High" },
    { id: "2", name: "Apex Solutions PLC", value: 62500, stage: "Proposal", priority: "Urgent" },
    { id: "3", name: "Zenith Corp Renewal", value: 28500, stage: "Negotiation", priority: "Normal" },
    { id: "4", name: "Nexus Cloud Contract", value: 74000, stage: "Closed Won", priority: "High" },
  ]);
  const [newDealName, setNewDealName] = useState("");
  const [newDealVal, setNewDealVal] = useState("35000");

  function handleMoveStage(dealId: string, nextStage: string) {
    setDeals(deals.map((d) => (d.id === dealId ? { ...d, stage: nextStage } : d)));
  }

  function handleAddDeal(stage: string) {
    if (!newDealName.trim()) return;
    setDeals([
      ...deals,
      {
        id: crypto.randomUUID(),
        name: newDealName.trim(),
        value: Number(newDealVal) || 25000,
        stage,
        priority: "High",
      },
    ]);
    setNewDealName("");
  }

  const stages = ["Qualified", "Proposal", "Negotiation", "Closed Won"];

  return (
    <div className="w-full bg-white border border-zinc-200 rounded-2xl p-6 text-zinc-900 space-y-6 shadow-xl font-sans">
      {/* Sandbox Header */}
      <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
        <div className="flex items-center gap-3">
          <div className="size-8 rounded-lg bg-violet-600 flex items-center justify-center font-bold text-white shadow-sm">
            A
          </div>
          <div>
            {isEditingTitle ? (
              <Input
                value={companyName}
                onChange={(e) => setCompanyName(e.target.value)}
                onBlur={() => setIsEditingTitle(false)}
                className="h-7 text-sm font-bold bg-zinc-50 text-zinc-900 border-violet-500"
                autoFocus
              />
            ) : (
              <h3
                onClick={() => setIsEditingTitle(true)}
                className="font-bold text-base text-zinc-900 flex items-center gap-2 cursor-pointer hover:text-violet-600 transition-colors"
                title="Click to edit company name in sandbox!"
              >
                {companyName} Sales Pipeline
                <Edit3 className="size-3.5 text-violet-500 opacity-70" />
              </h3>
            )}
            <p className="text-[11px] text-zinc-500">
              ⚡ Interactive Sandbox — Click & drag deals, edit deal values live!
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-semibold">
            Live Sandbox Active
          </span>
        </div>
      </div>

      {/* Kanban Pipeline Columns */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {stages.map((stage) => {
          const stageDeals = deals.filter((d) => d.stage === stage);
          const totalVal = stageDeals.reduce((acc, d) => acc + d.value, 0);

          return (
            <div key={stage} className="bg-zinc-50 border border-zinc-200 rounded-xl p-3.5 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between border-b border-zinc-200 pb-2 mb-3">
                  <span className="text-xs font-bold uppercase tracking-wider text-zinc-500">{stage}</span>
                  <span className="text-xs font-bold text-violet-700">${totalVal.toLocaleString()}</span>
                </div>

                <div className="space-y-2">
                  {stageDeals.map((deal) => (
                    <div
                      key={deal.id}
                      className="bg-white border border-zinc-200/90 rounded-lg p-3 space-y-2 hover:border-violet-500/60 transition-all shadow-sm group"
                    >
                      <div className="flex items-start justify-between">
                        <span className="text-xs font-bold text-zinc-900">{deal.name}</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-violet-50 text-violet-700 font-semibold">
                          {deal.priority}
                        </span>
                      </div>
                      <div className="text-xs font-bold text-emerald-600">
                        ${deal.value.toLocaleString()}
                      </div>

                      {/* Move Stage Buttons */}
                      <div className="flex gap-1 pt-1 opacity-90 group-hover:opacity-100 transition-opacity">
                        {stages.map((s) => (
                          <button
                            key={s}
                            onClick={() => handleMoveStage(deal.id, s)}
                            className={`text-[9px] px-1.5 py-0.5 rounded border transition-colors ${
                              s === stage ? "bg-violet-600 text-white border-violet-600 font-semibold" : "bg-zinc-100 hover:bg-zinc-200 text-zinc-600 border-zinc-200"
                            }`}
                          >
                            {s.slice(0, 3)}
                          </button>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Add Deal Input */}
              <div className="pt-2 border-t border-zinc-200 mt-3">
                <div className="flex gap-1">
                  <Input
                    placeholder="New Deal Name"
                    value={newDealName}
                    onChange={(e) => setNewDealName(e.target.value)}
                    className="h-7 text-[11px] bg-white border-zinc-200 text-zinc-900"
                  />
                  <Button
                    size="sm"
                    className="h-7 px-2 text-[10px] bg-violet-600 hover:bg-violet-700 text-white font-bold shadow-sm"
                    onClick={() => handleAddDeal(stage)}
                  >
                    <Plus className="size-3" />
                  </Button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// 2. Interactive Pricing Calculator Sandbox (Light Mode)
function PricingCalculatorSandbox({ config }: { config?: SandboxConfig }) {
  const [users, setUsers] = useState(25);
  const [isAnnual, setIsAnnual] = useState(true);

  const pricePerUser = isAnnual ? 15 : 19;
  const monthlyTotal = users * pricePerUser;
  const annualSavings = users * (19 - 15) * 12;

  return (
    <div className="w-full bg-white border border-zinc-200 rounded-2xl p-6 text-zinc-900 space-y-6 shadow-xl font-sans max-w-2xl mx-auto">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-violet-50 text-violet-700 border border-violet-200 text-xs font-semibold">
          <Calculator className="size-3.5 text-violet-600" /> Interactive Pricing Calculator Sandbox
        </div>
        <h3 className="text-xl font-extrabold text-zinc-900">Estimate Your Team Cost</h3>
        <p className="text-xs text-zinc-500">Drag the slider to test seat volume discounts in real-time!</p>
      </div>

      <div className="bg-zinc-50 border border-zinc-200 p-5 rounded-xl space-y-6">
        <div>
          <div className="flex items-center justify-between text-xs mb-2">
            <span className="font-semibold text-zinc-600">Team Active Seats</span>
            <span className="text-base font-black text-violet-600">{users} Users</span>
          </div>
          <input
            type="range"
            min={1}
            max={200}
            value={users}
            onChange={(e) => setUsers(Number(e.target.value))}
            className="w-full accent-violet-600 h-2 bg-zinc-200 rounded-lg cursor-pointer"
          />
        </div>

        <div className="flex items-center justify-center gap-3">
          <span className={`text-xs font-medium ${!isAnnual ? "text-zinc-900 font-bold" : "text-zinc-500"}`}>Monthly</span>
          <button
            onClick={() => setIsAnnual(!isAnnual)}
            className={`w-12 h-6 rounded-full p-1 transition-colors ${isAnnual ? "bg-violet-600" : "bg-zinc-300"}`}
          >
            <div className={`size-4 rounded-full bg-white transition-transform ${isAnnual ? "translate-x-6" : ""}`} />
          </button>
          <span className={`text-xs font-medium ${isAnnual ? "text-zinc-900 font-bold" : "text-zinc-500"}`}>
            Annual <span className="text-[10px] text-emerald-600 font-bold ml-1">(Save 20%)</span>
          </span>
        </div>

        <div className="p-4 border border-violet-200 rounded-xl bg-violet-50/80 text-center space-y-1">
          <div className="text-3xl font-black text-zinc-900">${monthlyTotal}<span className="text-xs font-semibold text-zinc-500">/mo</span></div>
          {isAnnual && (
            <div className="text-xs text-emerald-600 font-bold">
              🎉 Saves ${annualSavings.toLocaleString()} per year with annual billing!
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// 3. Interactive SaaS Metrics Sandbox (Light Mode)
function SaaSMetricsSandbox({ config }: { config?: SandboxConfig }) {
  const [revenue, setRevenue] = useState(config?.variables?.revenue || "$145,280");
  const [users, setUsers] = useState(config?.variables?.userCount || "2,450");
  const [timeframe, setTimeframe] = useState("Monthly");

  return (
    <div className="w-full bg-white border border-zinc-200 rounded-2xl p-6 text-zinc-900 space-y-6 shadow-xl font-sans">
      <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
        <div>
          <h3 className="font-bold text-base text-zinc-900">Quantum Metrics Sandbox</h3>
          <p className="text-xs text-zinc-500">Click any metric number to edit value directly!</p>
        </div>
        <select
          value={timeframe}
          onChange={(e) => setTimeframe(e.target.value)}
          className="bg-zinc-50 border border-zinc-200 text-xs text-zinc-800 rounded-lg px-2.5 py-1 font-medium"
        >
          <option value="Weekly">Weekly</option>
          <option value="Monthly">Monthly</option>
          <option value="Quarterly">Quarterly</option>
        </select>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-xl space-y-1">
          <div className="text-xs text-zinc-500 font-semibold">Total Revenue</div>
          <Input
            value={revenue}
            onChange={(e) => setRevenue(e.target.value)}
            className="h-8 text-xl font-black text-emerald-600 bg-transparent border-0 p-0 focus-visible:ring-0"
          />
          <div className="text-[10px] text-emerald-600 flex items-center gap-1 font-semibold">
            <TrendingUp className="size-3" /> +14.2% vs last period
          </div>
        </div>

        <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-xl space-y-1">
          <div className="text-xs text-zinc-500 font-semibold">Active Users</div>
          <Input
            value={users}
            onChange={(e) => setUsers(e.target.value)}
            className="h-8 text-xl font-black text-blue-600 bg-transparent border-0 p-0 focus-visible:ring-0"
          />
          <div className="text-[10px] text-blue-600 flex items-center gap-1 font-semibold">
            <Users className="size-3" /> +8.1% user growth
          </div>
        </div>

        <div className="bg-zinc-50 border border-zinc-200 p-4 rounded-xl space-y-1">
          <div className="text-xs text-zinc-500 font-semibold">Retention Rate</div>
          <div className="text-xl font-black text-violet-600 py-1">94.8%</div>
          <div className="text-[10px] text-violet-600 flex items-center gap-1 font-semibold">
            <Sparkles className="size-3" /> Top 5% SaaS Benchmark
          </div>
        </div>
      </div>
    </div>
  );
}
