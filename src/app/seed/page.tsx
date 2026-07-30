"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function SeedPage() {
  const router = useRouter();

  useEffect(() => {
    const tour = {
      id: "demo-tour",
      name: "Quantum Analytics — Guided Walkthrough",
      description:
        "An interactive self-guided tour showcasing revenue growth metrics, API key management, and conversion funnel analytics.",
      isSandboxDemo: false,
      leadForm: {
        enabled: false,
        title: "Unlock Quantum Analytics Full Interactive Tour",
        description: "Join 2,500+ product teams using Quantum Analytics to scale revenue and user retention.",
        buttonText: "Explore Interactive Demo",
        fields: { email: true, name: true, company: true },
        triggerStepIndex: 1,
        allowSkip: true,
      },
      analytics: {
        views: 142,
        completions: 98,
        leads: [
          {
            id: "lead-1",
            email: "sarah.connor@acmecorp.com",
            name: "Sarah Connor",
            company: "Acme Corp",
            submittedAt: new Date(Date.now() - 86400000 * 2).toISOString(),
          },
          {
            id: "lead-2",
            email: "alex.tech@nexus.io",
            name: "Alex Vance",
            company: "Nexus Cloud",
            submittedAt: new Date(Date.now() - 86400000).toISOString(),
          },
        ],
      },
      steps: [
        {
          id: "step-0",
          type: "screenshot",
          screenshot: "/demo/dashboard.jpg",
          title: "Executive Revenue & User Dashboard",
          description:
            "Track monthly active users, total revenue, signups, and churn rates in real-time.",
          hotspots: [
            {
              id: "hs-0",
              x: 22,
              y: 46,
              width: 52,
              height: 42,
              tooltip: "Click the Revenue Growth chart to drill into API credentials & account settings.",
              targetStepId: "step-1",
              style: "pulse",
            },
          ],
          order: 0,
        },
        {
          id: "step-1",
          type: "screenshot",
          screenshot: "/demo/settings.jpg",
          title: "API Keys & Integrations Panel",
          description:
            "Generate production API keys, configure dark mode preferences, and manage access roles.",
          hotspots: [
            {
              id: "hs-1",
              x: 43,
              y: 28,
              width: 48,
              height: 22,
              tooltip: "Click Generate API key to open the conversion analytics dashboard.",
              targetStepId: "step-2",
              style: "pulse",
            },
          ],
          order: 1,
        },
        {
          id: "step-2",
          type: "screenshot",
          screenshot: "/demo/analytics.jpg",
          title: "Conversion Funnel & Retention Heatmap",
          description:
            "Analyze daily active users (DAU), dropoff rates at each onboarding stage, and weekly cohort retention.",
          hotspots: [
            {
              id: "hs-2",
              x: 62,
              y: 38,
              width: 25,
              height: 22,
              tooltip: "Click to finish this tour walkthrough!",
              targetStepId: null,
              style: "pulse",
            },
          ],
          order: 2,
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const sandboxTour = {
      id: "sandbox-tour",
      name: "Aether CRM & Pricing — Interactive Sandbox Playground",
      description:
        "Free-roam live HTML sandbox demo. Click & drag Kanban deal cards, edit values live, and test seat volume discount sliders!",
      isSandboxDemo: true,
      leadForm: {
        enabled: false,
        title: "Get Full Access to Interactive Sandbox",
        description: "Test live HTML components without creating an account.",
        buttonText: "Start Sandbox",
        fields: { email: true, name: false, company: false },
        triggerStepIndex: 0,
        allowSkip: true,
      },
      analytics: {
        views: 89,
        completions: 64,
        leads: [],
      },
      steps: [
        {
          id: "sandbox-step-0",
          type: "sandbox",
          screenshot: "",
          title: "CRM Deal Pipeline Playground",
          description: "Click deal cards, edit stage names, and drag deals between Qualified, Proposal, and Closed Won columns!",
          hotspots: [],
          sandboxConfig: {
            template: "crm_pipeline",
            variables: { companyName: "Nexus Cloud", revenue: "$240,000" },
          },
          order: 0,
        },
        {
          id: "sandbox-step-1",
          type: "sandbox",
          screenshot: "",
          title: "Interactive Team Pricing Calculator",
          description: "Test seat count scaling and toggle annual vs monthly discounts live in real-time.",
          hotspots: [],
          sandboxConfig: {
            template: "pricing_calculator",
          },
          order: 1,
        },
        {
          id: "sandbox-step-2",
          type: "sandbox",
          screenshot: "",
          title: "Live SaaS Metrics & Revenue Panel",
          description: "Click metric numbers to change values live and test timeframe filters.",
          hotspots: [],
          sandboxConfig: {
            template: "saas_dashboard",
            variables: { revenue: "$198,400", userCount: "4,120" },
          },
          order: 2,
        },
      ],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const existing = JSON.parse(localStorage.getItem("tourly-tours") || "[]");
    
    // Update or insert demo-tour
    const idx = existing.findIndex((t: any) => t.id === "demo-tour");
    if (idx >= 0) existing[idx] = tour;
    else existing.push(tour);

    // Update or insert sandbox-tour
    const sIdx = existing.findIndex((t: any) => t.id === "sandbox-tour");
    if (sIdx >= 0) existing[sIdx] = sandboxTour;
    else existing.push(sandboxTour);

    localStorage.setItem("tourly-tours", JSON.stringify(existing));
    router.push("/");
  }, [router]);

  return (
    <div className="flex items-center justify-center h-screen bg-background text-muted-foreground text-sm">
      Initializing high-res guided tours & interactive sandbox demos...
    </div>
  );
}
