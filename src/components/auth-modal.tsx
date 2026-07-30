"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Sparkles, LogIn, UserPlus, ArrowRight, ShieldCheck, CheckCircle2, Lock } from "lucide-react";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  defaultTab?: "login" | "signup";
}

export function AuthModal({ open, onOpenChange, defaultTab = "login" }: Props) {
  const [tab, setTab] = useState<"login" | "signup">(defaultTab);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const { login, loginAsDemo } = useAuth();
  const router = useRouter();

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter a valid email address");
      return;
    }
    const user = login(email, name);
    toast.success(`Welcome back, ${user.name}!`);
    onOpenChange(false);
    router.push("/dashboard");
  }

  function handleQuickDemoLogin() {
    const user = loginAsDemo();
    toast.success(`Logged in as ${user.name} (PRO Workspace)!`);
    onOpenChange(false);
    router.push("/dashboard");
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md bg-white border border-zinc-200 shadow-2xl rounded-3xl p-6 font-sans">
        <DialogHeader className="space-y-1 text-center">
          <div className="size-10 rounded-2xl bg-emerald-600 flex items-center justify-center mx-auto text-white shadow-md shadow-emerald-600/30">
            <Lock className="size-5" />
          </div>
          <DialogTitle className="text-xl font-extrabold text-zinc-900 tracking-tight">
            {tab === "login" ? "Log in to Tourly Studio" : "Create Your Free Tourly Account"}
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-500">
            Access your interactive product demos, sandboxes, and buyer analytics.
          </DialogDescription>
        </DialogHeader>

        {/* Quick Demo Preset Button (1-Click Login) */}
        <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-2xl space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-extrabold text-emerald-900 flex items-center gap-1.5">
              <Sparkles className="size-3.5 text-emerald-600" /> Instant Demo Creator Account
            </span>
            <span className="text-[10px] bg-emerald-600 text-white font-bold px-2 py-0.5 rounded-full">PRO Access</span>
          </div>
          <Button
            onClick={handleQuickDemoLogin}
            className="w-full h-9 bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md flex items-center justify-center gap-2"
          >
            <LogIn className="size-4" /> 1-Click Fast Login ➔
          </Button>
        </div>

        <div className="relative my-2">
          <div className="absolute inset-0 flex items-center">
            <div className="w-full border-t border-zinc-200" />
          </div>
          <div className="relative flex justify-center text-[10px] uppercase font-bold tracking-wider">
            <span className="bg-white px-3 text-zinc-400">Or continue with email</span>
          </div>
        </div>

        {/* Email Login / Signup Form */}
        <form onSubmit={handleSubmit} className="space-y-3">
          {tab === "signup" && (
            <div>
              <Label className="text-xs font-bold text-zinc-700">Full Name</Label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Alex Morgan"
                className="mt-1 h-9 text-xs bg-zinc-50 border-zinc-300"
              />
            </div>
          )}

          <div>
            <Label className="text-xs font-bold text-zinc-700">Work Email</Label>
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
              className="mt-1 h-9 text-xs bg-zinc-50 border-zinc-300"
            />
          </div>

          <Button type="submit" className="w-full h-10 bg-zinc-900 hover:bg-zinc-800 text-white font-bold text-xs mt-2">
            {tab === "login" ? "Sign In to Workspace ➔" : "Create Account ➔"}
          </Button>
        </form>

        <div className="pt-2 text-center text-xs text-zinc-500">
          {tab === "login" ? (
            <p>
              Don't have an account?{" "}
              <button onClick={() => setTab("signup")} className="font-bold text-emerald-600 hover:underline">
                Sign up free
              </button>
            </p>
          ) : (
            <p>
              Already have an account?{" "}
              <button onClick={() => setTab("login")} className="font-bold text-emerald-600 hover:underline">
                Log in here
              </button>
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
