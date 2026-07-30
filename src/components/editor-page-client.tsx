"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import { Tour, getTour } from "@/lib/tours";
import { TourEditor } from "@/components/tour-editor";
import Link from "next/link";
import { ArrowLeft, Play } from "lucide-react";

export function EditorPageClient() {
  const params = useParams();
  const id = params?.id as string;
  const [tour, setTour] = useState<Tour | null>(null);
  const [, setKey] = useState(0);

  useEffect(() => {
    if (id) {
      setTour(getTour(id));
    }
  }, [id]);

  function refresh() {
    if (id) {
      setTour(getTour(id));
      setKey((k) => k + 1);
    }
  }

  if (!tour) {
    return (
      <div className="flex flex-col items-center justify-center h-screen space-y-4 text-center bg-slate-50 text-zinc-800">
        <p className="text-lg font-bold">Product Demo Editor Loading...</p>
        <Link href="/dashboard" className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md">
          Return to Workspace Dashboard ➔
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="h-14 border-b flex items-center justify-between px-4 bg-card">
        <div className="flex items-center gap-3">
          <Link href="/dashboard" className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="size-4" />
            Dashboard
          </Link>
          <span className="text-sm font-medium">{tour.name}</span>
          <span className="text-xs text-muted-foreground">
            {tour.steps.length} step{tour.steps.length !== 1 ? "s" : ""}
          </span>
        </div>
        <Link
          href={`/play/${tour.id}`}
          className="inline-flex items-center gap-1 h-7 px-2.5 text-sm font-medium rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 transition-colors"
        >
          <Play className="size-3.5" />
          Preview
        </Link>
      </header>
      <TourEditor tour={tour} onRefresh={refresh} />
    </div>
  );
}
