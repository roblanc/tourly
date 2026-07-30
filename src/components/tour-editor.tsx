"use client";

import { useState } from "react";
import type { Tour, TourStep, LeadFormConfig } from "@/lib/tours";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { HotspotEditor } from "@/components/hotspot-editor";
import { SandboxPlayer } from "@/components/sandbox-player";
import {
  addStep,
  addSandboxStep,
  updateStep,
  removeStep,
  reorderSteps,
  saveTour,
} from "@/lib/tours";
import {
  Trash2,
  ImageUp,
  ChevronDown,
  ChevronUp,
  UserCheck,
  Code2,
  Sparkles,
} from "lucide-react";
import { toast } from "sonner";

interface Props {
  tour: Tour;
  onRefresh: () => void;
}

export function TourEditor({ tour: initialTour, onRefresh }: Props) {
  const [tour, setTour] = useState<Tour>(initialTour);
  const [selectedStepId, setSelectedStepId] = useState<string | null>(
    tour.steps[0]?.id ?? null
  );
  const [showLeadModal, setShowLeadModal] = useState(false);
  const [showSandboxModal, setShowSandboxModal] = useState(false);

  const selectedStep = tour.steps.find((s) => s.id === selectedStepId) ?? null;

  function handleAddStep() {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const dataUrl = await fileToDataUrl(file);
      const step = addStep(tour.id, dataUrl);
      if (step) {
        setSelectedStepId(step.id);
        refresh();
        toast.success("Screenshot step added");
      }
    };
    input.click();
  }

  function handleAddSandbox(template: "crm_pipeline" | "pricing_calculator" | "saas_dashboard") {
    const step = addSandboxStep(tour.id, template);
    if (step) {
      setSelectedStepId(step.id);
      refresh();
      setShowSandboxModal(false);
      toast.success("Interactive Sandbox step added");
    }
  }

  function fileToDataUrl(file: File): Promise<string> {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => resolve(e.target!.result as string);
      reader.readAsDataURL(file);
    });
  }

  function handleReplaceScreenshot(stepId: string) {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (!file) return;
      const dataUrl = await fileToDataUrl(file);
      updateStep(tour.id, stepId, { screenshot: dataUrl, type: "screenshot" });
      refresh();
      toast.success("Screenshot updated");
    };
    input.click();
  }

  function handleRemoveStep(stepId: string) {
    if (!confirm("Remove this step?")) return;
    removeStep(tour.id, stepId);
    if (selectedStepId === stepId) {
      const updated = tour.steps.filter((s) => s.id !== stepId);
      setSelectedStepId(updated[0]?.id ?? null);
    }
    refresh();
  }

  function handleMoveStep(index: number, direction: -1 | 1) {
    const newIndex = index + direction;
    if (newIndex < 0 || newIndex >= tour.steps.length) return;
    reorderSteps(tour.id, index, newIndex);
    refresh();
  }

  function handleUpdateName(name: string) {
    const updated = { ...tour, name };
    saveTour(updated);
    setTour(updated);
  }

  function handleUpdateDescription(description: string) {
    const updated = { ...tour, description };
    saveTour(updated);
    setTour(updated);
  }

  function handleUpdateLeadForm(leadForm: LeadFormConfig) {
    const updated = { ...tour, leadForm };
    saveTour(updated);
    setTour(updated);
    toast.success("Lead capture settings saved");
  }

  function refresh() {
    onRefresh();
    const updated = getTourFromStorage(tour.id);
    if (updated) setTour(updated);
  }

  const sortedSteps = [...tour.steps].sort((a, b) => a.order - b.order);
  const leadConfig: LeadFormConfig = tour.leadForm || {
    enabled: false,
    title: "Get instant access to full demo",
    description: "Enter your email to unlock all features and interact with this tour.",
    buttonText: "Continue Demo",
    fields: { email: true, name: true, company: false },
    triggerStepIndex: 0,
    allowSkip: true,
  };

  return (
    <div className="flex h-[calc(100vh-3.5rem)]">
      <aside className="w-72 border-r flex flex-col shrink-0 bg-card">
        <div className="p-3 border-b space-y-2">
          <Input
            value={tour.name}
            onChange={(e) => handleUpdateName(e.target.value)}
            className="h-8 text-sm font-medium"
            placeholder="Tour name"
          />
          <Textarea
            value={tour.description}
            onChange={(e) => handleUpdateDescription(e.target.value)}
            className="h-14 text-xs resize-none"
            placeholder="Description (optional)"
          />

          <Dialog open={showLeadModal} onOpenChange={setShowLeadModal}>
            <DialogTrigger
              render={
                <Button
                  variant={leadConfig.enabled ? "default" : "outline"}
                  size="sm"
                  className="w-full h-8 text-xs justify-between"
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <UserCheck className="size-3.5" />
                    Lead Capture Form
                  </span>
                  <span className="text-[10px] opacity-80">
                    {leadConfig.enabled ? "ON" : "OFF"}
                  </span>
                </Button>
              }
            />

            <DialogContent className="max-w-md">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2">
                  <UserCheck className="size-5 text-primary" />
                  Lead Capture Gate Settings
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-4 py-2">
                <div className="flex items-center justify-between p-3 border rounded-lg bg-muted/20">
                  <div>
                    <div className="text-sm font-medium">Enable Lead Gate</div>
                    <div className="text-xs text-muted-foreground">
                      Require users to enter contact info to view tour
                    </div>
                  </div>
                  <input
                    type="checkbox"
                    checked={leadConfig.enabled}
                    onChange={(e) =>
                      handleUpdateLeadForm({
                        ...leadConfig,
                        enabled: e.target.checked,
                      })
                    }
                    className="size-4 rounded accent-primary cursor-pointer"
                  />
                </div>

                {leadConfig.enabled && (
                  <div className="space-y-3 pt-2">
                    <div>
                      <Label className="text-xs">Form Title</Label>
                      <Input
                        value={leadConfig.title}
                        onChange={(e) =>
                          handleUpdateLeadForm({
                            ...leadConfig,
                            title: e.target.value,
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </div>

                    <div>
                      <Label className="text-xs">Form Description</Label>
                      <Input
                        value={leadConfig.description}
                        onChange={(e) =>
                          handleUpdateLeadForm({
                            ...leadConfig,
                            description: e.target.value,
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </div>

                    <div>
                      <Label className="text-xs">Button Text</Label>
                      <Input
                        value={leadConfig.buttonText}
                        onChange={(e) =>
                          handleUpdateLeadForm({
                            ...leadConfig,
                            buttonText: e.target.value,
                          })
                        }
                        className="h-8 text-xs"
                      />
                    </div>

                    <div>
                      <Label className="text-xs">Show before step</Label>
                      <select
                        className="flex h-8 w-full rounded-md border border-input bg-transparent px-2 text-xs"
                        value={leadConfig.triggerStepIndex}
                        onChange={(e) =>
                          handleUpdateLeadForm({
                            ...leadConfig,
                            triggerStepIndex: Number(e.target.value),
                          })
                        }
                      >
                        {tour.steps.map((s, idx) => (
                          <option key={s.id} value={idx}>
                            Step {idx + 1}: {s.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-2 pt-1 border-t">
                      <Label className="text-xs font-semibold">Form Fields</Label>
                      <div className="grid grid-cols-2 gap-2 text-xs">
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={leadConfig.fields.name}
                            onChange={(e) =>
                              handleUpdateLeadForm({
                                ...leadConfig,
                                fields: {
                                  ...leadConfig.fields,
                                  name: e.target.checked,
                                },
                              })
                            }
                          />
                          Require Name
                        </label>
                        <label className="flex items-center gap-1.5 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={leadConfig.fields.company}
                            onChange={(e) =>
                              handleUpdateLeadForm({
                                ...leadConfig,
                                fields: {
                                  ...leadConfig.fields,
                                  company: e.target.checked,
                                },
                              })
                            }
                          />
                          Require Company
                        </label>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="flex-1 overflow-auto p-2 space-y-1">
          {sortedSteps.map((step, i) => (
            <StepListItem
              key={step.id}
              step={step}
              index={i}
              isSelected={step.id === selectedStepId}
              total={sortedSteps.length}
              onSelect={() => setSelectedStepId(step.id)}
              onRemove={() => handleRemoveStep(step.id)}
              onMoveUp={() => handleMoveStep(i, -1)}
              onMoveDown={() => handleMoveStep(i, 1)}
              onReplaceScreenshot={() => handleReplaceScreenshot(step.id)}
            />
          ))}
        </div>

        {/* Add Step Controls */}
        <div className="p-3 border-t space-y-2">
          <Button
            variant="outline"
            className="w-full text-xs h-8 justify-start"
            onClick={handleAddStep}
          >
            <ImageUp className="size-3.5 mr-1.5 text-cyan-400" />
            Add Screenshot Step
          </Button>

          <Dialog open={showSandboxModal} onOpenChange={setShowSandboxModal}>
            <DialogTrigger
              render={
                <Button
                  className="w-full text-xs h-8 glow-btn text-white font-semibold justify-start"
                >
                  <Code2 className="size-3.5 mr-1.5" />
                  Add Interactive Sandbox
                </Button>
              }
            />
            <DialogContent className="glass-card max-w-md border-violet-500/30">
              <DialogHeader>
                <DialogTitle className="flex items-center gap-2 text-lg">
                  <Code2 className="size-5 text-violet-400" />
                  Select Sandbox Template
                </DialogTitle>
              </DialogHeader>

              <div className="space-y-3 py-2">
                <button
                  onClick={() => handleAddSandbox("crm_pipeline")}
                  className="w-full p-3 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-violet-50 hover:border-violet-300 text-left transition-all space-y-1 group"
                >
                  <div className="font-bold text-sm text-zinc-900 group-hover:text-violet-700">
                    📊 CRM Sales Pipeline Sandbox
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Interactive Kanban deal board with drag/move stage controls & live deal amounts.
                  </div>
                </button>

                <button
                  onClick={() => handleAddSandbox("pricing_calculator")}
                  className="w-full p-3 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-violet-50 hover:border-violet-300 text-left transition-all space-y-1 group"
                >
                  <div className="font-bold text-sm text-zinc-900 group-hover:text-violet-700">
                    🧮 Interactive Pricing Calculator
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Real-time seat volume slider and annual/monthly billing discount calculator.
                  </div>
                </button>

                <button
                  onClick={() => handleAddSandbox("saas_dashboard")}
                  className="w-full p-3 rounded-xl border border-zinc-200 bg-zinc-50 hover:bg-violet-50 hover:border-violet-300 text-left transition-all space-y-1 group"
                >
                  <div className="font-bold text-sm text-zinc-900 group-hover:text-violet-700">
                    ⚡ SaaS Metrics & Revenue Sandbox
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Editable revenue and DAU metric cards with live filter dropdowns.
                  </div>
                </button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </aside>

      <main className="flex-1 overflow-auto p-6">
        {selectedStep ? (
          <div className="max-w-4xl mx-auto space-y-6">
            <div className="flex items-center gap-3">
              <Input
                value={selectedStep.title}
                onChange={(e) => {
                  updateStep(tour.id, selectedStep.id, {
                    title: e.target.value,
                  });
                  refresh();
                }}
                className="text-lg font-semibold h-10"
                placeholder="Step title"
              />
              {selectedStep.type === "sandbox" && (
                <span className="text-xs px-2.5 py-1 rounded-full bg-violet-500/20 text-violet-300 border border-violet-500/30 shrink-0 font-semibold flex items-center gap-1">
                  <Code2 className="size-3" /> Live Sandbox
                </span>
              )}
            </div>

            <Textarea
              value={selectedStep.description}
              onChange={(e) => {
                updateStep(tour.id, selectedStep.id, {
                  description: e.target.value,
                });
                refresh();
              }}
              className="text-sm resize-none"
              placeholder="Describe what this step shows..."
              rows={2}
            />

            {/* Render Sandbox Preview in Editor or Hotspot Canvas */}
            {selectedStep.type === "sandbox" ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between p-3 border border-violet-500/30 rounded-xl bg-violet-500/10">
                  <div className="flex items-center gap-2">
                    <Sparkles className="size-4 text-violet-400" />
                    <span className="text-xs font-semibold text-white">Sandbox Interactive Preview</span>
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    Template: <strong className="text-violet-300 uppercase">{selectedStep.sandboxConfig?.template}</strong>
                  </span>
                </div>

                <div className="rounded-xl border overflow-hidden shadow-xl">
                  <SandboxPlayer config={selectedStep.sandboxConfig} />
                </div>
              </div>
            ) : (
              <HotspotEditor
                tourId={tour.id}
                step={selectedStep}
                tour={tour}
                onRefresh={() => {
                  refresh();
                }}
              />
            )}
          </div>
        ) : (
          <div className="flex items-center justify-center h-full text-muted-foreground">
            <div className="text-center">
              <ImageUp className="size-12 mx-auto mb-3 opacity-30" />
              <p className="text-sm">
                {tour.steps.length === 0
                  ? "Add a screenshot or interactive sandbox to get started"
                  : "Select a step to edit"}
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

function StepListItem({
  step,
  index,
  isSelected,
  total,
  onSelect,
  onRemove,
  onMoveUp,
  onMoveDown,
  onReplaceScreenshot,
}: {
  step: TourStep;
  index: number;
  isSelected: boolean;
  total: number;
  onSelect: () => void;
  onRemove: () => void;
  onMoveUp: () => void;
  onMoveDown: () => void;
  onReplaceScreenshot: () => void;
}) {
  const isSandbox = step.type === "sandbox";

  return (
    <div
      className={`group flex items-center gap-2 p-2 rounded-md cursor-pointer border transition-colors
        ${isSelected ? "bg-primary/5 border-primary/30" : "border-transparent hover:bg-muted/50"}
      `}
      onClick={onSelect}
    >
      <div className="flex flex-col gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          className="size-3 text-muted-foreground hover:text-foreground disabled:opacity-20"
          onClick={(e) => {
            e.stopPropagation();
            onMoveUp();
          }}
          disabled={index === 0}
        >
          <ChevronUp className="size-3" />
        </button>
        <button
          className="size-3 text-muted-foreground hover:text-foreground disabled:opacity-20"
          onClick={(e) => {
            e.stopPropagation();
            onMoveDown();
          }}
          disabled={index === total - 1}
        >
          <ChevronDown className="size-3" />
        </button>
      </div>

      <div
        className="size-10 rounded border bg-muted/30 shrink-0 overflow-hidden flex items-center justify-center"
        onDoubleClick={(e) => {
          if (!isSandbox) {
            e.stopPropagation();
            onReplaceScreenshot();
          }
        }}
      >
        {isSandbox ? (
          <Code2 className="size-5 text-violet-400" />
        ) : (
          <img
            src={step.screenshot}
            alt=""
            className="w-full h-full object-cover"
          />
        )}
      </div>

      <div className="min-w-0 flex-1">
        <p className="text-xs font-medium truncate flex items-center gap-1">
          {step.title}
        </p>
        <p className="text-[10px] text-muted-foreground">
          {isSandbox ? "Live Sandbox" : `${step.hotspots.length} hotspots`}
        </p>
      </div>

      <button
        className="size-6 opacity-0 group-hover:opacity-100 transition-opacity text-muted-foreground hover:text-destructive"
        onClick={(e) => {
          e.stopPropagation();
          onRemove();
        }}
      >
        <Trash2 className="size-3.5" />
      </button>
    </div>
  );
}

function getTourFromStorage(id: string): Tour | null {
  const raw = localStorage.getItem("tourly-tours");
  if (!raw) return null;
  try {
    const tours: Tour[] = JSON.parse(raw);
    return tours.find((t) => t.id === id) ?? null;
  } catch {
    return null;
  }
}
