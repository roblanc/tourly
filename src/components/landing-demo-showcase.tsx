"use client";

import { useState } from "react";
import {
  Smartphone,
  Wand2,
  Box,
  Bot,
  Maximize2,
  Home as HomeIcon,
  HelpCircle,
  Settings,
  Video,
  Camera,
  EyeOff,
  Sparkles,
  ArrowLeft,
  ArrowRight,
  Send,
  ArrowDownLeft,
  ArrowUpRight,
  Plus,
  TrendingUp,
  CreditCard,
  Search,
  ZoomIn,
  Check
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

type Mode = "guided" | "sandbox" | "mobile" | "ai_agent";

export function LandingDemoShowcase() {
  const [activeMode, setActiveMode] = useState<Mode>("guided");
  const [guidedStep, setGuidedStep] = useState(1);
  const [activeNavTab, setActiveNavTab] = useState<"home" | "transactions" | "cards">("home");
  const [balance, setBalance] = useState("$5,144,707.08");
  const [showSendModal, setShowSendModal] = useState(false);
  const [recipient, setRecipient] = useState("Jane Doe");
  const [amount, setAmount] = useState("45,000");
  const [autoZoomEnabled, setAutoZoomEnabled] = useState(true);

  // Safe Supademo Zoom & Pan coordinates (clamped to prevent any clipping)
  const zoomOrigins: Record<number, { x: string; y: string; scale: number }> = {
    1: { x: "28%", y: "35%", scale: 1.07 },  // Focus on Transactions menu item (safe padded origin)
    2: { x: "72%", y: "25%", scale: 1.08 },  // Focus on Send Money button (safe padded origin)
    3: { x: "50%", y: "50%", scale: 1.05 },  // Focus on Transfer Modal (centered)
    4: { x: "28%", y: "45%", scale: 1.07 },  // Focus on Cards tab
  };

  const currentZoom = autoZoomEnabled && activeMode === "guided"
    ? zoomOrigins[guidedStep] || { x: "50%", y: "50%", scale: 1 }
    : { x: "50%", y: "50%", scale: 1 };

  function handleStep1Click() {
    setGuidedStep(2);
    setActiveNavTab("transactions");
  }

  function handleStep2Click() {
    setGuidedStep(3);
    setShowSendModal(true);
  }

  function handleStep3Click() {
    setGuidedStep(4);
    setShowSendModal(false);
    setActiveNavTab("cards");
  }

  function handleStep4Click() {
    setGuidedStep(1);
    setActiveNavTab("home");
  }

  return (
    <div className="w-full max-w-5xl mx-auto space-y-4 my-8 font-sans">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-blue-50 border border-blue-200 text-blue-700 text-xs font-semibold shadow-sm">
          <Sparkles className="size-3.5 text-blue-600 animate-pulse" />
          <span>Interactive Guided HTML Tour with Supademo Auto-Zoom</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold text-zinc-900 tracking-tight">
          Pan & Zoom Focus Engine + Interactive Anchored Tooltips
        </h2>
        <p className="text-xs sm:text-sm text-zinc-600 max-w-xl mx-auto">
          Watch the viewport smoothly zoom and pan onto focused elements as you step through the workflow!
        </p>
      </div>

      {/* Mac Outer Frame */}
      <div className="relative rounded-2xl border border-zinc-200 bg-white shadow-2xl shadow-slate-300/70 overflow-hidden transition-all">
        {/* macOS Top Bar */}
        <div className="h-10 bg-[#1e2330] text-white border-b border-zinc-700 px-4 flex items-center justify-between select-none z-30 relative">
          <div className="flex items-center gap-2">
            <div className="size-3 rounded-full bg-[#ff5f56]" />
            <div className="size-3 rounded-full bg-[#ffbd2e]" />
            <div className="size-3 rounded-full bg-[#27c93f]" />
          </div>

          <div className="flex items-center gap-2 bg-[#121620] border border-zinc-700 px-4 py-1 rounded-full text-[11px] text-zinc-300 font-mono max-w-md w-full justify-center">
            <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
            <span className="truncate">https://demo.mercury.com/dashboard</span>
          </div>

          {/* Auto-Zoom Toggle Control */}
          <div className="flex items-center gap-3 text-zinc-300 text-xs">
            <button
              onClick={() => setAutoZoomEnabled(!autoZoomEnabled)}
              className={`px-2.5 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition-all border ${
                autoZoomEnabled
                  ? "bg-blue-600 text-white border-blue-400 shadow-sm"
                  : "bg-zinc-800 text-zinc-400 border-zinc-700 hover:text-white"
              }`}
              title="Toggle Supademo Pan & Zoom effect"
            >
              <ZoomIn className="size-3 text-amber-300" />
              {autoZoomEnabled ? "Pan & Zoom: ON" : "Pan & Zoom: OFF"}
            </button>
            <Maximize2 className="size-3.5 hover:text-white cursor-pointer" />
          </div>
        </div>

        {/* Main Canvas Viewport Container (Clamped to prevent clipping) */}
        <div className="relative min-h-[520px] bg-[#f8fafc] flex flex-col justify-between overflow-hidden p-2 sm:p-4">
          <div
            className="flex-1 flex flex-col justify-between transition-transform duration-700 ease-out rounded-xl bg-white border border-zinc-200/60 shadow-sm"
            style={{
              transform: `scale(${currentZoom.scale})`,
              transformOrigin: `${currentZoom.x} ${currentZoom.y}`,
            }}
          >
            {/* Top Mercury App Header */}
            <div className="h-14 bg-white border-b border-zinc-200 px-6 flex items-center justify-between rounded-t-xl">
              <div className="flex items-center gap-3">
                <div className="size-8 rounded-lg bg-slate-900 flex items-center justify-center font-bold text-white shadow-sm text-xs">
                  M
                </div>
                <span className="font-bold text-sm text-zinc-900">Mercury Demo</span>
              </div>

              <div className="flex items-center gap-3">
                <div className="relative w-64 hidden sm:block">
                  <Search className="size-3.5 absolute left-3 top-2.5 text-zinc-400" />
                  <Input placeholder="Search or jump to... (⌘K)" className="pl-9 h-8 text-xs bg-zinc-50 border-zinc-200" />
                </div>
                <Button size="sm" className="h-8 text-xs bg-blue-600 hover:bg-blue-700 text-white font-bold px-3">
                  Move Money ▾
                </Button>
              </div>
            </div>

            {/* Canvas Content Grid */}
            <div className="flex-1 flex overflow-hidden">
              {/* Sidebar Navigation */}
              <div className="w-52 bg-white border-r border-zinc-200 p-3 space-y-4 shrink-0">
                <div className="space-y-1 text-xs">
                  <button
                    onClick={() => setActiveNavTab("home")}
                    className={`w-full p-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
                      activeNavTab === "home" ? "bg-blue-50 text-blue-700 font-extrabold" : "text-zinc-600 hover:bg-zinc-100"
                    }`}
                  >
                    <HomeIcon className="size-4 text-blue-600" /> Home
                  </button>

                  {/* Step 1 Target: Transactions Sidebar Item */}
                  <div className="relative">
                    <button
                      onClick={handleStep1Click}
                      className={`w-full p-2 rounded-lg font-bold flex items-center justify-between transition-all ${
                        activeNavTab === "transactions" ? "bg-blue-50 text-blue-700 font-extrabold" : "text-zinc-600 hover:bg-zinc-100"
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <Send className="size-4 text-blue-600" /> Transactions
                      </span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-zinc-100 text-zinc-600 font-bold">5</span>
                    </button>

                    {/* STEP 1 ANCHORED TOOLTIP BEACON */}
                    {guidedStep === 1 && activeMode === "guided" && (
                      <div className="absolute top-0 left-full ml-3 z-50 flex items-center animate-in fade-in zoom-in-95 duration-200">
                        <button
                          onClick={handleStep1Click}
                          className="size-6 rounded-full bg-[#0072eb] border-2 border-white shadow-lg flex items-center justify-center animate-pulse cursor-pointer shrink-0 z-50"
                          title="Click to advance!"
                        >
                          <div className="size-2 rounded-full bg-white" />
                        </button>

                        <div className="ml-2 w-60 bg-[#0072eb] text-white p-3 rounded-xl shadow-2xl border border-blue-400/40 relative">
                          <div className="absolute top-3 -left-2 w-3 h-3 bg-[#0072eb] rotate-45 border-l border-b border-blue-400/40" />

                          <p className="text-xs font-bold leading-relaxed text-white">
                            Simply click through any product or workflow...
                          </p>

                          <div className="mt-2 pt-2 border-t border-white/20 flex items-center justify-between text-[11px]">
                            <span className="text-blue-100 font-medium">Step 1 of 4</span>
                            <button
                              onClick={handleStep1Click}
                              className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold flex items-center gap-1"
                            >
                              Transactions ➔
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  <button
                    onClick={() => setActiveNavTab("cards")}
                    className={`w-full p-2 rounded-lg font-bold flex items-center gap-2 transition-all ${
                      activeNavTab === "cards" ? "bg-blue-50 text-blue-700 font-extrabold" : "text-zinc-600 hover:bg-zinc-100"
                    }`}
                  >
                    <CreditCard className="size-4 text-blue-600" /> Cards
                  </button>
                </div>
              </div>

              {/* Main Canvas View */}
              <div className="flex-1 p-6 space-y-6 overflow-y-auto relative">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-xl font-extrabold text-zinc-900">Welcome, Jane</h2>
                    <p className="text-xs text-zinc-500">Mercury Financial Treasury Dashboard</p>
                  </div>

                  {/* STEP 2 TARGET: Send Money Button */}
                  <div className="relative">
                    <Button
                      onClick={handleStep2Click}
                      className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold text-xs shadow-sm flex items-center gap-1.5"
                    >
                      <Send className="size-3.5" /> + Send Money
                    </Button>

                    {/* STEP 2 TOOLTIP BEACON */}
                    {guidedStep === 2 && activeMode === "guided" && (
                      <div className="absolute top-11 right-0 z-50 flex flex-col items-end animate-in fade-in duration-200">
                        <div className="w-68 bg-[#0072eb] text-white p-3.5 rounded-2xl shadow-2xl border border-blue-400/40 relative">
                          <div className="absolute -top-2 right-6 w-3 h-3 bg-[#0072eb] rotate-45 border-l border-t border-blue-400/40" />

                          <p className="text-xs font-bold leading-relaxed text-white">
                            Click "+ Send Money" to initiate instant ACH & wire payouts.
                          </p>

                          <div className="mt-2.5 pt-2 border-t border-white/20 flex items-center justify-between text-[11px]">
                            <span className="text-blue-100 font-medium">Step 2 of 4</span>
                            <button
                              onClick={handleStep2Click}
                              className="px-2.5 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-white font-bold"
                            >
                              Send Money ➔
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Balance & Chart Section */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="md:col-span-2 bg-white border border-zinc-200 rounded-2xl p-5 space-y-4 shadow-sm relative">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-500">Mercury Balance</span>
                      <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 font-bold border border-emerald-200">
                        ↗ $1.7M ↘ -$423K
                      </span>
                    </div>

                    <div className="text-3xl font-black text-zinc-900">{balance}</div>

                    <div className="h-20 w-full">
                      <svg className="w-full h-full text-blue-600" viewBox="0 0 400 60" fill="none">
                        <path d="M0 45 Q 60 20, 120 35 T 240 15 T 360 25 T 400 10" stroke="currentColor" strokeWidth="3" fill="none" />
                      </svg>
                    </div>
                  </div>

                  {/* Side Accounts List */}
                  <div className="bg-white border border-zinc-200 rounded-2xl p-5 space-y-3 shadow-sm">
                    <span className="text-xs font-bold text-zinc-700">Accounts</span>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-zinc-100">
                        <span className="text-zinc-600">Credit Card</span>
                        <span className="font-bold text-zinc-900">$12,505.87</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-100">
                        <span className="text-zinc-600">Treasury</span>
                        <span className="font-bold text-zinc-900">$200,000.00</span>
                      </div>
                      <div className="flex justify-between py-1 border-b border-zinc-100">
                        <span className="text-zinc-600">Ops / Payroll</span>
                        <span className="font-bold text-emerald-600">$2,023,267.12</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* STEP 3 TARGET: Send Money Modal Simulation */}
                {showSendModal && (
                  <div className="absolute inset-0 bg-black/40 backdrop-blur-xs z-30 flex items-center justify-center p-4">
                    <div className="bg-white border border-zinc-200 rounded-2xl p-5 shadow-2xl max-w-md w-full space-y-3 relative">
                      <h3 className="font-bold text-base text-zinc-900">Send ACH / Wire Transfer</h3>
                      <div className="space-y-3 text-xs">
                        <div>
                          <label className="text-zinc-500 font-semibold">Recipient Name</label>
                          <Input value={recipient} onChange={(e) => setRecipient(e.target.value)} className="mt-1 h-8" />
                        </div>
                        <div>
                          <label className="text-zinc-500 font-semibold">Amount (USD)</label>
                          <Input value={amount} onChange={(e) => setAmount(e.target.value)} className="mt-1 h-8 font-bold text-blue-600" />
                        </div>
                        <Button onClick={handleStep3Click} className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white font-bold mt-1">
                          Confirm Transfer ➔
                        </Button>
                      </div>

                      {/* STEP 3 TOOLTIP BEACON INSIDE MODAL (Completely contained, no clipping!) */}
                      {guidedStep === 3 && activeMode === "guided" && (
                        <div className="relative mt-3 z-50 bg-[#0072eb] text-white p-3 rounded-xl shadow-xl border border-blue-400/40 animate-in fade-in duration-200">
                          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-3 h-3 bg-[#0072eb] rotate-45 border-l border-t border-blue-400/40" />
                          <p className="text-xs font-bold leading-relaxed text-center">
                            Click "Confirm Transfer" to complete the interactive sandbox transaction.
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* SUPADEMO WATERMARK BADGE */}
          <div className="absolute bottom-4 right-4 z-40 bg-white/95 border border-zinc-200 text-zinc-800 text-[11px] font-bold px-3 py-1.5 rounded-xl shadow-lg flex items-center gap-1.5 backdrop-blur-md">
            <span className="size-4 rounded bg-blue-600 text-white font-black text-[9px] flex items-center justify-center">S</span>
            <span>Made with Tourly</span>
          </div>
        </div>

        {/* Bottom Mode Switcher Dock */}
        <div className="bg-[#f4f6f8] border-t border-zinc-200 px-4 py-3 flex items-center justify-center relative z-30">
          <div className="bg-white border border-zinc-200 p-1.5 rounded-2xl flex items-center gap-1 sm:gap-2 shadow-md max-w-full overflow-x-auto scrollbar-none">
            <button
              onClick={() => {
                setActiveMode("guided");
                setGuidedStep(1);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeMode === "guided"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/25 scale-105"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
              }`}
            >
              <Wand2 className="size-3.5" />
              <span>Guided Tour (Pan & Zoom)</span>
            </button>

            <button
              onClick={() => setActiveMode("sandbox")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeMode === "sandbox"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/25 scale-105"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
              }`}
            >
              <Box className="size-3.5" />
              <span>Live Sandbox</span>
            </button>

            <button
              onClick={() => setActiveMode("ai_agent")}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all whitespace-nowrap ${
                activeMode === "ai_agent"
                  ? "bg-blue-600 text-white shadow-md shadow-blue-500/25 scale-105"
                  : "text-zinc-600 hover:text-zinc-900 hover:bg-zinc-100"
              }`}
            >
              <Bot className="size-3.5" />
              <span>AI Demo Agent</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
