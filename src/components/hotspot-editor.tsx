"use client";

import { useState, useRef, useCallback } from "react";
import type { Hotspot, TourStep, Tour } from "@/lib/tours";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Sparkles } from "lucide-react";
import { addHotspot, updateHotspot, removeHotspot } from "@/lib/tours";
import { toast } from "sonner";

interface Props {
  tourId: string;
  step: TourStep;
  tour: Tour;
  onRefresh: () => void;
}

export function HotspotEditor({ tourId, step, tour, onRefresh }: Props) {
  const [drawing, setDrawing] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMouseDown = useCallback(
    (e: React.MouseEvent) => {
      if (!drawing) return;
      const r = containerRef.current?.getBoundingClientRect();
      if (!r) return;
      const x = ((e.clientX - r.left) / r.width) * 100;
      const y = ((e.clientY - r.top) / r.height) * 100;
      const hs = addHotspot(tourId, step.id, {
        x,
        y,
        width: 8,
        height: 6,
        tooltip: "Click here to discover more",
        targetStepId: null,
        style: "pulse",
      });
      if (hs) {
        setSelectedId(hs.id);
        setDrawing(false);
        onRefresh();
        toast.success("Hotspot added");
      }
    },
    [drawing, tourId, step.id, onRefresh]
  );

  function handleUpdate(
    hotspotId: string,
    field: keyof Hotspot,
    value: string | number | null
  ) {
    updateHotspot(tourId, step.id, hotspotId, { [field]: value });
    onRefresh();
  }

  function handleDelete(hotspotId: string) {
    removeHotspot(tourId, step.id, hotspotId);
    if (selectedId === hotspotId) setSelectedId(null);
    onRefresh();
  }

  const selected = step.hotspots.find((h) => h.id === selectedId) ?? null;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={drawing ? "default" : "outline"}
            onClick={() => setDrawing(!drawing)}
          >
            {drawing ? "Cancel" : "Add Hotspot"}
          </Button>
          <span className="text-xs text-muted-foreground">
            {drawing
              ? "Click on the screenshot to place a hotspot"
              : `${step.hotspots.length} hotspot${step.hotspots.length !== 1 ? "s" : ""}`}
          </span>
        </div>
      </div>

      <div
        ref={containerRef}
        className="relative border rounded-lg overflow-hidden cursor-crosshair bg-black/5"
        onMouseDown={handleMouseDown}
      >
        <img
          src={step.screenshot}
          alt={step.title}
          className="w-full h-auto"
          draggable={false}
        />

        {step.hotspots.map((hs) => (
          <button
            key={hs.id}
            className={`absolute border-2 rounded-md transition-all cursor-pointer
              ${selectedId === hs.id ? "border-primary bg-primary/30 z-10 shadow-lg" : "border-white/70 bg-black/20 hover:bg-black/30"}
            `}
            style={{
              left: `${hs.x}%`,
              top: `${hs.y}%`,
              width: `${hs.width}%`,
              height: `${hs.height}%`,
            }}
            onClick={(e) => {
              e.stopPropagation();
              setSelectedId(selectedId === hs.id ? null : hs.id);
            }}
          >
            <span className="absolute -top-2 -right-2 size-4 rounded-full bg-primary text-primary-foreground text-[10px] font-bold flex items-center justify-center shadow">
              {step.hotspots.indexOf(hs) + 1}
            </span>
          </button>
        ))}
      </div>

      {selected && (
        <SelectedHotspotPanel
          hotspot={selected}
          index={step.hotspots.indexOf(selected)}
          stepId={step.id}
          tourId={tourId}
          tour={tour}
          stepTitle={step.title}
          onUpdate={handleUpdate}
          onDelete={handleDelete}
        />
      )}
    </div>
  );
}

function SelectedHotspotPanel({
  hotspot,
  index,
  stepId,
  tourId,
  tour,
  stepTitle,
  onUpdate,
  onDelete,
}: {
  hotspot: Hotspot;
  index: number;
  stepId: string;
  tourId: string;
  tour: Tour;
  stepTitle: string;
  onUpdate: (id: string, field: keyof Hotspot, value: string | number | null) => void;
  onDelete: (id: string) => void;
}) {
  function handleSuggestTooltip() {
    const suggestions = [
      `Click here to explore ${stepTitle || "this feature"}`,
      `Learn more about ${stepTitle || "our product options"}`,
      `Click to see how this works`,
      `Navigate to the next section`,
    ];
    const picked = suggestions[Math.floor(Math.random() * suggestions.length)];
    onUpdate(hotspot.id, "tooltip", picked);
    toast.success("AI copy suggested!");
  }

  return (
    <div className="border rounded-lg p-4 space-y-3 bg-card">
      <div className="flex items-center justify-between">
        <h4 className="text-sm font-medium">Hotspot #{index + 1} Settings</h4>
        <Button size="sm" variant="ghost" onClick={() => onDelete(hotspot.id)}>
          <X className="size-3.5" />
        </Button>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <div>
          <Label className="text-xs">X Position (%)</Label>
          <Input
            type="number"
            value={Math.round(hotspot.x)}
            onChange={(e) => onUpdate(hotspot.id, "x", Number(e.target.value))}
            className="h-8 text-xs"
            min={0}
            max={100}
          />
        </div>
        <div>
          <Label className="text-xs">Y Position (%)</Label>
          <Input
            type="number"
            value={Math.round(hotspot.y)}
            onChange={(e) => onUpdate(hotspot.id, "y", Number(e.target.value))}
            className="h-8 text-xs"
            min={0}
            max={100}
          />
        </div>
        <div>
          <Label className="text-xs">Size W/H (%)</Label>
          <div className="flex gap-1">
            <Input
              type="number"
              value={Math.round(hotspot.width)}
              onChange={(e) =>
                onUpdate(hotspot.id, "width", Number(e.target.value))
              }
              className="h-8 text-xs w-[calc(50%-2px)]"
              min={1}
              max={100}
            />
            <Input
              type="number"
              value={Math.round(hotspot.height)}
              onChange={(e) =>
                onUpdate(hotspot.id, "height", Number(e.target.value))
              }
              className="h-8 text-xs w-[calc(50%-2px)]"
              min={1}
              max={100}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2">
        <div>
          <Label className="text-xs">Visual Style</Label>
          <select
            className="flex h-8 w-full rounded-md border border-input bg-transparent px-2 text-xs"
            value={hotspot.style || "pulse"}
            onChange={(e) => onUpdate(hotspot.id, "style", e.target.value)}
          >
            <option value="pulse">Beacon Pulse</option>
            <option value="solid">Solid Accent</option>
            <option value="border">Clean Border</option>
          </select>
        </div>

        <div>
          <Label className="text-xs">Goes to step</Label>
          <select
            className="flex h-8 w-full rounded-md border border-input bg-transparent px-2 text-xs"
            value={hotspot.targetStepId ?? ""}
            onChange={(e) =>
              onUpdate(hotspot.id, "targetStepId", e.target.value || null)
            }
          >
            <option value="">Next step (default)</option>
            {tour.steps
              .filter((s) => s.id !== stepId)
              .map((s) => (
                <option key={s.id} value={s.id}>
                  {s.title}
                </option>
              ))}
          </select>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1">
          <Label className="text-xs">Tooltip Copy</Label>
          <button
            type="button"
            onClick={handleSuggestTooltip}
            className="text-[11px] text-primary flex items-center gap-1 hover:underline"
          >
            <Sparkles className="size-3" /> AI Suggest
          </button>
        </div>
        <Input
          value={hotspot.tooltip}
          onChange={(e) => onUpdate(hotspot.id, "tooltip", e.target.value)}
          className="h-8 text-xs"
          placeholder="Click here to continue..."
        />
      </div>
    </div>
  );
}
