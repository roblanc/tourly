"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { AuthModal } from "@/components/auth-modal";
import { LandingDemoShowcase } from "@/components/landing-demo-showcase";
import { Button } from "@/components/ui/button";
import {
  Compass,
  Sparkles,
  Wand2,
  Box,
  Bot,
  GitFork,
  LayoutGrid,
  CheckCircle2,
  ArrowRight,
  ShieldCheck,
  Video,
  Eye,
  TrendingUp,
  Users,
  LogIn,
  LayoutDashboard,
  Play,
  Zap,
  Globe
} from "lucide-react";

export default function HomePage() {
  const { user } = useAuth();
  const [authOpen, setAuthOpen] = useState(false);
  const [authTab, setAuthTab] = useState<"login" | "signup">("login");
  const router = useRouter();

  function openLogin() {
    setAuthTab("login");
    setAuthOpen(true);
  }

  function openSignup() {
    setAuthTab("signup");
    setAuthOpen(true);
  }

  return (
    <div className="min-h-screen bg-slate-50 text-zinc-900 font-sans flex flex-col selection:bg-emerald-500 selection:text-white">
      {/* Top Navbar */}
      <header className="border-b border-zinc-200 bg-white/90 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          {/* Brand Logo */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2">
              <div className="size-9 rounded-xl bg-emerald-600 flex items-center justify-center shadow-lg shadow-emerald-500/20 text-white font-bold">
                <Compass className="size-5" />
              </div>
              <span className="font-black text-xl tracking-tight text-zinc-900">
                tourly<span className="text-emerald-600">.io</span>
              </span>
            </Link>
          </div>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-xs font-bold text-zinc-600">
            <a href="#features" className="hover:text-emerald-600 transition-colors">Features</a>
            <a href="#showcase" className="hover:text-emerald-600 transition-colors">Demo Hub</a>
            <a href="#pricing" className="hover:text-emerald-600 transition-colors">Pricing</a>
            <a href="#solutions" className="hover:text-emerald-600 transition-colors">Solutions</a>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            {user ? (
              <Link href="/dashboard">
                <Button size="sm" className="h-9 px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20">
                  <LayoutDashboard className="size-4 mr-1.5" /> Workspace Dashboard ➔
                </Button>
              </Link>
            ) : (
              <>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={openLogin}
                  className="h-9 px-3.5 text-xs font-bold text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100"
                >
                  <LogIn className="size-3.5 mr-1.5 text-emerald-600" /> Log In
                </Button>
                <Button
                  size="sm"
                  onClick={openSignup}
                  className="h-9 px-4 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md shadow-emerald-600/20"
                >
                  Start Free Trial ➔
                </Button>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-12 pb-16 px-6 max-w-7xl mx-auto text-center space-y-6">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold shadow-xs">
          <Sparkles className="size-3.5 text-emerald-600 animate-pulse" />
          <span>The Next-Gen Interactive Product Demo Platform</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-black text-zinc-900 tracking-tight leading-[1.1] max-w-4xl mx-auto">
          Create Pixel-Perfect <span className="bg-gradient-to-r from-emerald-600 to-emerald-800 bg-clip-text text-transparent">Product Demos & Sandboxes</span> in Seconds
        </h1>

        <p className="text-base sm:text-lg text-zinc-600 max-w-2xl mx-auto font-medium leading-relaxed">
          Supercharge sales conversion with AI-powered interactive walkthroughs, free-roam HTML sandboxes, and multi-path buyer journeys.
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <Button
            size="lg"
            onClick={openSignup}
            className="h-12 px-7 text-sm font-extrabold bg-emerald-600 hover:bg-emerald-700 text-white shadow-xl shadow-emerald-600/25"
          >
            Start Free Account ➔
          </Button>
          <a href="#showcase">
            <Button
              variant="outline"
              size="lg"
              className="h-12 px-6 text-sm font-bold border-zinc-300 text-zinc-700 hover:bg-zinc-100"
            >
              <Play className="size-4 mr-2 text-emerald-600" /> Explore Sample Demos
            </Button>
          </a>
        </div>

        {/* Live Supademo Replica Interactive Showcase */}
        <div className="pt-6">
          <LandingDemoShowcase />
        </div>
      </section>

      {/* Features Grid */}
      <section id="features" className="py-20 bg-white border-t border-zinc-200">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-3xl font-extrabold text-zinc-900 tracking-tight">
              Everything You Need to Close Deals Faster
            </h2>
            <p className="text-sm text-zinc-600">
              Built for product managers, sales engineers, and growth marketers.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 rounded-3xl bg-slate-50 border border-zinc-200 space-y-3 hover:border-emerald-500 transition-all">
              <div className="size-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Wand2 className="size-5" />
              </div>
              <h3 className="font-extrabold text-lg text-zinc-900">Guided Screenshot Tours</h3>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Capture web apps instantly with hotspot beacons, pan & zoom effects, and custom callout tooltips.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-50 border border-zinc-200 space-y-3 hover:border-emerald-500 transition-all">
              <div className="size-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Box className="size-5" />
              </div>
              <h3 className="font-extrabold text-lg text-zinc-900">Free-Roam Sandboxes</h3>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Allow prospects to type, edit values, and explore live HTML/CSS environments safely without live backend risk.
              </p>
            </div>

            <div className="p-6 rounded-3xl bg-slate-50 border border-zinc-200 space-y-3 hover:border-emerald-500 transition-all">
              <div className="size-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center font-bold">
                <Bot className="size-5" />
              </div>
              <h3 className="font-extrabold text-lg text-zinc-900">24/7 AI Demo Agents</h3>
              <p className="text-xs text-zinc-600 leading-relaxed">
                Agentic discovery copilot that answers prospect questions, plays voiceovers, and qualifies leads in real-time.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 bg-slate-50 border-t border-zinc-200">
        <div className="max-w-7xl mx-auto px-6 space-y-12">
          <div className="text-center space-y-3 max-w-2xl mx-auto">
            <h2 className="text-3xl font-extrabold text-zinc-900 tracking-tight">
              Simple, Transparent Pricing
            </h2>
            <p className="text-sm text-zinc-600">Start for free and scale as your product demo views grow.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <div className="bg-white border border-zinc-200 rounded-3xl p-8 space-y-6 shadow-sm">
              <div className="space-y-1">
                <h3 className="font-extrabold text-lg text-zinc-900">Free Starter</h3>
                <p className="text-xs text-zinc-500">Perfect for trying Tourly on personal projects.</p>
              </div>
              <div className="text-4xl font-black text-zinc-900">$0 <span className="text-xs text-zinc-400 font-semibold">/ month</span></div>
              <Button onClick={openSignup} variant="outline" className="w-full h-10 text-xs font-bold border-zinc-300">
                Get Started Free
              </Button>
              <ul className="space-y-2.5 text-xs text-zinc-600 pt-2">
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-600" /> 3 Interactive Demos</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-600" /> 1,000 Views / mo</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-600" /> Guided Tours</li>
              </ul>
            </div>

            {/* Pro Plan */}
            <div className="bg-white border-2 border-emerald-500 rounded-3xl p-8 space-y-6 shadow-xl relative scale-105">
              <span className="absolute -top-3.5 right-6 bg-emerald-600 text-white font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
                Most Popular
              </span>
              <div className="space-y-1">
                <h3 className="font-extrabold text-lg text-zinc-900">Pro Creator</h3>
                <p className="text-xs text-zinc-500">For growing SaaS sales & product teams.</p>
              </div>
              <div className="text-4xl font-black text-zinc-900">$49 <span className="text-xs text-zinc-400 font-semibold">/ month</span></div>
              <Button onClick={openSignup} className="w-full h-10 text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white shadow-md">
                Start 14-Day Free Trial
              </Button>
              <ul className="space-y-2.5 text-xs text-zinc-600 pt-2">
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-600" /> Unlimited Demos & Sandboxes</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-600" /> AI Demo Agents & Voiceovers</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-600" /> Multi-Path Route Hubs</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-600" /> Custom Branding & Domains</li>
              </ul>
            </div>

            {/* Enterprise Plan */}
            <div className="bg-white border border-zinc-200 rounded-3xl p-8 space-y-6 shadow-sm">
              <div className="space-y-1">
                <h3 className="font-extrabold text-lg text-zinc-900">Enterprise</h3>
                <p className="text-xs text-zinc-500">For large security & compliance teams.</p>
              </div>
              <div className="text-4xl font-black text-zinc-900">$199 <span className="text-xs text-zinc-400 font-semibold">/ month</span></div>
              <Button onClick={openSignup} variant="outline" className="w-full h-10 text-xs font-bold border-zinc-300">
                Contact Sales
              </Button>
              <ul className="space-y-2.5 text-xs text-zinc-600 pt-2">
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-600" /> SSO & SOC2 Security</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-600" /> Dedicated Account Manager</li>
                <li className="flex items-center gap-2"><CheckCircle2 className="size-4 text-emerald-600" /> Custom CRM Integrations</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-white border-t border-zinc-200 py-10 px-6 text-center text-xs text-zinc-500 space-y-3">
        <div className="flex items-center justify-center gap-2 font-bold text-zinc-900">
          <Compass className="size-4 text-emerald-600" /> Tourly Interactive Platform
        </div>
        <p>© 2026 Tourly Inc. All rights reserved. Built for modern product teams.</p>
      </footer>

      {/* Auth Modal */}
      <AuthModal open={authOpen} onOpenChange={setAuthOpen} defaultTab={authTab} />
    </div>
  );
}
