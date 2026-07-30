"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { Tour, getTour } from "@/lib/tours";
import { TourPlayer } from "@/components/tour-player";

export function PlayPageClient() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const [tour, setTour] = useState<Tour | null>(null);

  useEffect(() => {
    if (id) {
      setTour(getTour(id));
    }
  }, [id]);

  if (!tour) {
    return (
      <div className="flex flex-col items-center justify-center h-screen space-y-4 text-center bg-slate-50 text-zinc-800">
        <p className="text-lg font-bold">Interactive Product Demo Loading...</p>
        <button
          onClick={() => router.push("/")}
          className="px-4 py-2 bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md"
        >
          Return to Tourly Home ➔
        </button>
      </div>
    );
  }

  return <TourPlayer tour={tour} onClose={() => router.push("/dashboard")} />;
}
