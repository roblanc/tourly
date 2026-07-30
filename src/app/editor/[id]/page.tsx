import { EditorPageClient } from "@/components/editor-page-client";

export async function generateStaticParams() {
  return [
    { id: "demo" },
    { id: "tour_demo_crm" },
    { id: "tour_demo_pricing" },
    { id: "tour_demo_mercury" },
    { id: "sample" },
  ];
}

export default function EditorPage() {
  return <EditorPageClient />;
}
