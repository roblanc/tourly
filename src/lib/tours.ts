export interface Hotspot {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  tooltip: string;
  targetStepId: string | null;
  style?: "pulse" | "solid" | "border";
  trigger?: "click" | "hover";
  zoomEnabled?: boolean;
  zoomScale?: number;
}

export interface LeadFormConfig {
  enabled: boolean;
  title: string;
  description: string;
  buttonText: string;
  fields: {
    email: boolean;
    name: boolean;
    company: boolean;
  };
  triggerStepIndex: number; // 0 means before step 1 (start)
  allowSkip: boolean;
}

export interface LeadSubmission {
  id: string;
  email: string;
  name?: string;
  company?: string;
  submittedAt: string;
}

export interface TourAnalytics {
  views: number;
  completions: number;
  leads: LeadSubmission[];
}

export type StepType = "screenshot" | "sandbox";

export interface SandboxConfig {
  template: "crm_pipeline" | "pricing_calculator" | "saas_dashboard" | "custom_html";
  customHtml?: string;
  variables?: Record<string, string>;
}

export interface TourStep {
  id: string;
  type?: StepType; // "screenshot" (default) or "sandbox"
  screenshot: string;
  title: string;
  description: string;
  hotspots: Hotspot[];
  sandboxConfig?: SandboxConfig;
  order: number;
}

export interface Tour {
  id: string;
  name: string;
  description: string;
  steps: TourStep[];
  isSandboxDemo?: boolean;
  leadForm?: LeadFormConfig;
  analytics?: TourAnalytics;
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "tourly-tours";

export function getTours(): Tour[] {
  if (typeof window === "undefined") return [];
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

export function getTour(id: string): Tour | null {
  const tours = getTours();
  return tours.find((t) => t.id === id) ?? null;
}

export function saveTour(tour: Tour): void {
  const tours = getTours();
  const idx = tours.findIndex((t) => t.id === tour.id);
  if (idx >= 0) {
    tours[idx] = { ...tour, updatedAt: new Date().toISOString() };
  } else {
    tours.push(tour);
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tours));
}

export function deleteTour(id: string): void {
  const tours = getTours().filter((t) => t.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(tours));
}

export function createTour(name: string, description: string, isSandboxDemo = false): Tour {
  const tour: Tour = {
    id: crypto.randomUUID(),
    name,
    description,
    steps: [],
    isSandboxDemo,
    leadForm: {
      enabled: false,
      title: "Get instant access to full demo",
      description: "Enter your email to unlock all features and interact with this tour.",
      buttonText: "Continue Demo",
      fields: { email: true, name: true, company: false },
      triggerStepIndex: 0,
      allowSkip: true,
    },
    analytics: {
      views: 0,
      completions: 0,
      leads: [],
    },
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  saveTour(tour);
  return tour;
}

export function recordTourView(tourId: string): void {
  const tour = getTour(tourId);
  if (!tour) return;
  if (!tour.analytics) {
    tour.analytics = { views: 0, completions: 0, leads: [] };
  }
  tour.analytics.views += 1;
  saveTour(tour);
}

export function recordTourCompletion(tourId: string): void {
  const tour = getTour(tourId);
  if (!tour) return;
  if (!tour.analytics) {
    tour.analytics = { views: 0, completions: 0, leads: [] };
  }
  tour.analytics.completions += 1;
  saveTour(tour);
}

export function addLeadSubmission(
  tourId: string,
  submission: Omit<LeadSubmission, "id" | "submittedAt">
): void {
  const tour = getTour(tourId);
  if (!tour) return;
  if (!tour.analytics) {
    tour.analytics = { views: 0, completions: 0, leads: [] };
  }
  const lead: LeadSubmission = {
    ...submission,
    id: crypto.randomUUID(),
    submittedAt: new Date().toISOString(),
  };
  tour.analytics.leads.push(lead);
  saveTour(tour);
}

export function addStep(tourId: string, screenshot: string): TourStep | null {
  const tour = getTour(tourId);
  if (!tour) return null;
  const step: TourStep = {
    id: crypto.randomUUID(),
    type: "screenshot",
    screenshot,
    title: `Step ${tour.steps.length + 1}`,
    description: "",
    hotspots: [],
    order: tour.steps.length,
  };
  tour.steps.push(step);
  saveTour(tour);
  return step;
}

export function addSandboxStep(
  tourId: string,
  template: SandboxConfig["template"] = "crm_pipeline"
): TourStep | null {
  const tour = getTour(tourId);
  if (!tour) return null;
  const step: TourStep = {
    id: crypto.randomUUID(),
    type: "sandbox",
    screenshot: "", // Rendered dynamically
    title: `Interactive Sandbox ${tour.steps.length + 1}`,
    description: "Prospects can click around and edit live data in this HTML sandbox playground.",
    hotspots: [],
    sandboxConfig: {
      template,
      variables: {
        companyName: "Acme Corp",
        revenue: "$145,280",
        userCount: "2,450",
      },
    },
    order: tour.steps.length,
  };
  tour.steps.push(step);
  saveTour(tour);
  return step;
}

export function updateStep(
  tourId: string,
  stepId: string,
  updates: Partial<TourStep>
): void {
  const tour = getTour(tourId);
  if (!tour) return;
  const idx = tour.steps.findIndex((s) => s.id === stepId);
  if (idx < 0) return;
  tour.steps[idx] = { ...tour.steps[idx], ...updates };
  saveTour(tour);
}

export function removeStep(tourId: string, stepId: string): void {
  const tour = getTour(tourId);
  if (!tour) return;
  tour.steps = tour.steps
    .filter((s) => s.id !== stepId)
    .map((s, i) => ({ ...s, order: i }));
  saveTour(tour);
}

export function reorderSteps(
  tourId: string,
  fromIndex: number,
  toIndex: number
): void {
  const tour = getTour(tourId);
  if (!tour) return;
  const [moved] = tour.steps.splice(fromIndex, 1);
  tour.steps.splice(toIndex, 0, moved);
  tour.steps = tour.steps.map((s, i) => ({ ...s, order: i }));
  saveTour(tour);
}

export function addHotspot(
  tourId: string,
  stepId: string,
  hotspot: Omit<Hotspot, "id">
): Hotspot | null {
  const tour = getTour(tourId);
  if (!tour) return null;
  const step = tour.steps.find((s) => s.id === stepId);
  if (!step) return null;
  const hs: Hotspot = {
    style: "pulse",
    trigger: "click",
    ...hotspot,
    id: crypto.randomUUID(),
  };
  step.hotspots.push(hs);
  saveTour(tour);
  return hs;
}

export function updateHotspot(
  tourId: string,
  stepId: string,
  hotspotId: string,
  updates: Partial<Hotspot>
): void {
  const tour = getTour(tourId);
  if (!tour) return;
  const step = tour.steps.find((s) => s.id === stepId);
  if (!step) return;
  const idx = step.hotspots.findIndex((h) => h.id === hotspotId);
  if (idx < 0) return;
  step.hotspots[idx] = { ...step.hotspots[idx], ...updates };
  saveTour(tour);
}

export function removeHotspot(
  tourId: string,
  stepId: string,
  hotspotId: string
): void {
  const tour = getTour(tourId);
  if (!tour) return;
  const step = tour.steps.find((s) => s.id === stepId);
  if (!step) return;
  step.hotspots = step.hotspots.filter((h) => h.id !== hotspotId);
  saveTour(tour);
}

export function exportTour(tour: Tour): string {
  return JSON.stringify(tour, null, 2);
}

export function importTour(json: string): Tour | null {
  try {
    const data = JSON.parse(json);
    if (!data.id || !data.name || !Array.isArray(data.steps)) return null;
    const tour: Tour = {
      ...data,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    saveTour(tour);
    return tour;
  } catch {
    return null;
  }
}
