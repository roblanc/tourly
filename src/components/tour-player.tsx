"use client";

import { useState, useCallback, useEffect } from "react";
import type { Tour } from "@/lib/tours";
import { recordTourView, recordTourCompletion, addLeadSubmission } from "@/lib/tours";
import { SandboxPlayer } from "@/components/sandbox-player";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, ChevronLeft, ChevronRight, Lock, Code2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  tour: Tour;
  onClose: () => void;
}

export function TourPlayer({ tour, onClose }: Props) {
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [showTooltip, setShowTooltip] = useState<Record<string, boolean>>({});
  const [leadFormSubmitted, setLeadFormSubmitted] = useState(false);
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [company, setCompany] = useState("");

  useEffect(() => {
    recordTourView(tour.id);
  }, [tour.id]);

  const step = tour.steps[currentStepIndex];

  const handleHotspotClick = useCallback(
    (targetStepId: string | null) => {
      if (targetStepId) {
        const idx = tour.steps.findIndex((s) => s.id === targetStepId);
        if (idx >= 0) setCurrentStepIndex(idx);
      } else {
        if (currentStepIndex >= tour.steps.length - 1) {
          recordTourCompletion(tour.id);
          toast.success("Tour completed!");
          onClose();
        } else {
          setCurrentStepIndex((prev) => Math.min(prev + 1, tour.steps.length - 1));
        }
      }
    },
    [tour.steps, currentStepIndex, tour.id, onClose]
  );

  function handleLeadSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (tour.leadForm?.fields.email && !email.trim()) {
      toast.error("Please enter your email");
      return;
    }
    addLeadSubmission(tour.id, {
      email: email.trim(),
      name: name.trim() || undefined,
      company: company.trim() || undefined,
    });
    setLeadFormSubmitted(true);
    toast.success("Thank you! Enjoy the product tour.");
  }

  if (!step) {
    return (
      <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center">
        <div className="text-white text-center">
          <p className="text-lg">No steps in this tour</p>
          <Button className="mt-4" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    );
  }

  const isFirst = currentStepIndex === 0;
  const isLast = currentStepIndex === tour.steps.length - 1;

  const leadConfig = tour.leadForm;
  const showLeadGate =
    leadConfig?.enabled &&
    !leadFormSubmitted &&
    currentStepIndex >= (leadConfig.triggerStepIndex ?? 0);

  const isSandboxStep = step.type === "sandbox";

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-background">
      <header className="flex items-center justify-between px-4 h-14 border-b shrink-0 bg-card">
        <div className="flex items-center gap-3">
          <Button size="icon" variant="ghost" onClick={onClose}>
            <X className="size-4" />
          </Button>
          <div className="flex items-center gap-2">
            <span className="text-sm font-semibold">{tour.name}</span>
            <span className="text-xs text-muted-foreground">
              Step {currentStepIndex + 1} of {tour.steps.length}
            </span>
            {isSandboxStep && (
              <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 flex items-center gap-1">
                <Code2 className="size-3" /> Live Sandbox
              </span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1">
          <Button
            size="sm"
            variant="ghost"
            disabled={isFirst}
            onClick={() => setCurrentStepIndex((p) => p - 1)}
          >
            <ChevronLeft className="size-4 mr-1" />
            Back
          </Button>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => {
              if (isLast) {
                recordTourCompletion(tour.id);
                onClose();
              } else {
                setCurrentStepIndex((p) => p + 1);
              }
            }}
          >
            {isLast ? "Finish" : "Next"}
            <ChevronRight className="size-4 ml-1" />
          </Button>
        </div>
      </header>

      <div className="flex-1 flex items-center justify-center p-4 bg-muted/30 overflow-auto relative">
        <div className="relative max-w-5xl w-full">
          {/* Render Live Sandbox Component or Screenshot Image */}
          {isSandboxStep ? (
            <div className="rounded-lg shadow-lg border overflow-hidden">
              <SandboxPlayer config={step.sandboxConfig} />
            </div>
          ) : (
            <img
              src={step.screenshot}
              alt={step.title}
              className="w-full h-auto rounded-lg shadow-lg border"
              draggable={false}
            />
          )}

          {!showLeadGate &&
            step.hotspots.map((hs) => {
              const isPulse = !hs.style || hs.style === "pulse";
              const isSolid = hs.style === "solid";

              return (
                <button
                  key={hs.id}
                  className={`absolute border-2 rounded-md transition-all cursor-pointer ${
                    isPulse
                      ? "border-primary bg-primary/20 animate-pulse hover:bg-primary/40"
                      : isSolid
                        ? "border-primary bg-primary text-primary-foreground font-semibold"
                        : "border-white/80 bg-black/20 hover:bg-black/40"
                  }`}
                  style={{
                    left: `${hs.x}%`,
                    top: `${hs.y}%`,
                    width: `${hs.width}%`,
                    height: `${hs.height}%`,
                  }}
                  onClick={() => {
                    setShowTooltip((prev) => ({
                      ...prev,
                      [hs.id]: !prev[hs.id],
                    }));
                  }}
                />
              );
            })}

          {!showLeadGate &&
            step.hotspots.map((hs) => {
              if (!showTooltip[hs.id]) return null;

              const flipLeft = hs.x > 50;
              const leftPos = flipLeft
                ? Math.max(1, hs.x - 28)
                : Math.min(72, hs.x + hs.width + 1);

              return (
                <div
                  key={`tip-${hs.id}`}
                  className="absolute bg-popover text-popover-foreground p-3.5 rounded-xl shadow-2xl border max-w-xs z-30 transition-all"
                  style={{
                    left: `${leftPos}%`,
                    top: `${hs.y}%`,
                  }}
                >
                  <p className="text-xs font-medium mb-3">{hs.tooltip}</p>
                  <Button
                    size="sm"
                    className="w-full h-8 text-xs glow-btn text-white"
                    onClick={() => {
                      setShowTooltip((prev) => ({
                        ...prev,
                        [hs.id]: false,
                      }));
                      handleHotspotClick(hs.targetStepId);
                    }}
                  >
                    {hs.targetStepId
                      ? "Go to step"
                      : isLast
                        ? "Finish Tour"
                        : "Continue"}
                  </Button>
                </div>
              );
            })}
        </div>

        {showLeadGate && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-40 flex items-center justify-center p-4">
            <div className="glass-card border rounded-2xl shadow-2xl p-6 max-w-md w-full space-y-4 text-center border-violet-500/30">
              <div className="size-12 rounded-full bg-violet-500/10 text-violet-400 border border-violet-500/20 flex items-center justify-center mx-auto">
                <Lock className="size-6" />
              </div>

              <div>
                <h3 className="text-xl font-bold text-white">{leadConfig.title}</h3>
                <p className="text-xs text-muted-foreground mt-1">
                  {leadConfig.description}
                </p>
              </div>

              <form onSubmit={handleLeadSubmit} className="space-y-3 text-left">
                {leadConfig.fields.name && (
                  <div>
                    <Label className="text-xs">Full Name</Label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Jane Doe"
                      className="h-9 text-xs"
                    />
                  </div>
                )}

                {leadConfig.fields.email && (
                  <div>
                    <Label className="text-xs">Work Email</Label>
                    <Input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="jane@company.com"
                      className="h-9 text-xs"
                    />
                  </div>
                )}

                {leadConfig.fields.company && (
                  <div>
                    <Label className="text-xs">Company Name</Label>
                    <Input
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="Acme Corp"
                      className="h-9 text-xs"
                    />
                  </div>
                )}

                <Button type="submit" className="w-full h-9 text-xs mt-2 glow-btn text-white font-semibold">
                  {leadConfig.buttonText || "Continue Demo"}
                </Button>

                {leadConfig.allowSkip && (
                  <button
                    type="button"
                    onClick={() => setLeadFormSubmitted(true)}
                    className="w-full text-center text-xs text-muted-foreground hover:underline pt-1"
                  >
                    Skip for now
                  </button>
                )}
              </form>
            </div>
          </div>
        )}
      </div>

      <footer className="px-4 h-16 border-t flex items-center justify-between shrink-0 bg-card">
        <div className="flex gap-1">
          {tour.steps.map((s, i) => (
            <button
              key={s.id}
              className={`h-1.5 rounded-full transition-all ${
                i === currentStepIndex
                  ? "w-6 bg-violet-500"
                  : i < currentStepIndex
                    ? "w-2 bg-violet-500/40"
                    : "w-2 bg-muted-foreground/20"
              }`}
              onClick={() => setCurrentStepIndex(i)}
            />
          ))}
        </div>
        <div className="text-right">
          <p className="text-sm font-medium">{step.title}</p>
          {step.description && (
            <p className="text-xs text-muted-foreground">{step.description}</p>
          )}
        </div>
      </footer>
    </div>
  );
}
