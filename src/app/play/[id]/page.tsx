import { PlayPageClient } from "@/components/play-page-client";

export async function generateStaticParams() {
  return [
    { id: "demo" },
    { id: "tour_demo_crm" },
    { id: "tour_demo_pricing" },
    { id: "tour_demo_mercury" },
    { id: "sample" },
  ];
}

export default function PlayPage() {
  return <PlayPageClient />;
}
