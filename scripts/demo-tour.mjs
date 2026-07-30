import { chromium } from 'playwright';
import { writeFileSync, mkdirSync } from 'fs';

const BASE = 'http://localhost:3000';
const OUT = '/Users/romica/Developer/GitHub/tourly/public/demo';

mkdirSync(OUT, { recursive: true });

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
const page = await context.newPage();

// Step 1: Screenshot the dashboard (empty state)
await page.goto(BASE);
await page.waitForTimeout(1000);
await page.screenshot({ path: `${OUT}/01-dashboard.png`, fullPage: false });

// Generate fake product screens
const pages = [
  { name: 'dashboard', content: '<div style="background:#fff;padding:40px;font-family:sans-serif"><h1 style="font-size:32px;color:#111">Dashboard</h1><div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:20px;margin-top:30px">' + Array(6).fill('<div style="height:120px;background:#f4f4f5;border-radius:12px;padding:20px"><div style="width:60%;height:12px;background:#e4e4e7;border-radius:4px;margin-bottom:12px"></div><div style="width:40%;height:12px;background:#e4e4e7;border-radius:4px"></div></div>').join('') + '</div></div>' },
  { name: 'settings', content: '<div style="background:#fff;padding:40px;font-family:sans-serif"><h1 style="font-size:32px;color:#111">Settings</h1><div style="margin-top:30px;max-width:500px">' + Array(4).fill('<div style="margin-bottom:20px"><div style="width:30%;height:10px;background:#e4e4e7;border-radius:4px;margin-bottom:8px"></div><div style="height:36px;background:#f4f4f5;border-radius:8px;border:1px solid #e4e4e7"></div></div>').join('') + '</div></div>' },
  { name: 'analytics', content: '<div style="background:#fff;padding:40px;font-family:sans-serif"><h1 style="font-size:32px;color:#111">Analytics</h1><div style="display:grid;grid-template-columns:1fr 1fr;gap:20px;margin-top:30px"><div style="height:200px;background:linear-gradient(180deg,#6366f1 0%,#a5b4fc 100%);border-radius:12px;padding:20px"><div style="color:#fff;font-size:14px">Revenue</div><div style="color:#fff;font-size:36px;font-weight:bold;margin-top:10px">$12,430</div></div><div style="height:200px;background:linear-gradient(180deg,#10b981 0%,#6ee7b7 100%);border-radius:12px;padding:20px"><div style="color:#fff;font-size:14px">Users</div><div style="color:#fff;font-size:36px;font-weight:bold;margin-top:10px">2,847</div></div></div></div>' },
  { name: 'team', content: '<div style="background:#fff;padding:40px;font-family:sans-serif"><h1 style="font-size:32px;color:#111">Team Members</h1><div style="margin-top:30px">' + Array(5).fill('<div style="display:flex;align-items:center;gap:16px;padding:12px;border-bottom:1px solid #f4f4f5"><div style="width:40px;height:40px;border-radius:20px;background:#6366f1;display:flex;align-items:center;justify-content:center;color:#fff;font-weight:bold">A</div><div><div style="font-weight:600">Alice Johnson</div><div style="font-size:12px;color:#71717a">alice@example.com</div></div></div>').join('') + '</div></div>' },
];

const screenshots = [];
for (const p of pages) {
  await page.setContent(`<html><body style="margin:0">${p.content}</body></html>`);
  await page.waitForTimeout(300);
  const path = `${OUT}/${p.name}.png`;
  await page.screenshot({ path });
  screenshots.push({ name: p.name, path: `/demo/${p.name}.png` });
}

// Create the demo tour with screenshots and hotspots
const updatedSteps = [
  {
    id: 'step-0',
    screenshot: `/demo/dashboard.png`,
    title: 'Welcome to your Dashboard',
    description: 'Get an overview of your key metrics at a glance. This is the first thing your users see when they log in.',
    hotspots: [{ id: 'hs-0', x: 10, y: 15, width: 30, height: 15, tooltip: 'View your monthly revenue and user growth', targetStepId: 'step-1' }],
    order: 0,
  },
  {
    id: 'step-1',
    screenshot: `/demo/settings.png`,
    title: 'Configure your Settings',
    description: 'Customize your profile, notification preferences, and account settings.',
    hotspots: [
      { id: 'hs-1', x: 5, y: 30, width: 50, height: 8, tooltip: 'Edit your profile information', targetStepId: 'step-2' },
      { id: 'hs-1b', x: 5, y: 45, width: 50, height: 8, tooltip: 'Configure notification settings', targetStepId: null },
    ],
    order: 1,
  },
  {
    id: 'step-2',
    screenshot: `/demo/analytics.png`,
    title: 'Track your Analytics',
    description: 'Monitor revenue, user growth, and other key business metrics in real time.',
    hotspots: [{ id: 'hs-2', x: 3, y: 35, width: 45, height: 50, tooltip: 'Click to drill into revenue details', targetStepId: 'step-3' }],
    order: 2,
  },
  {
    id: 'step-3',
    screenshot: `/demo/team.png`,
    title: 'Manage your Team',
    description: 'Invite team members, assign roles, and collaborate effectively.',
    hotspots: [],
    order: 3,
  },
];

const tour = {
  id: 'demo-tour',
  name: 'Tourly Demo — Product Walkthrough',
  description: 'See how interactive product demos work with this sample tour of a fictional SaaS app.',
  steps: updatedSteps,
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
};

await page.evaluate((t) => {
  const existing = JSON.parse(localStorage.getItem('tourly-tours') || '[]');
  const idx = existing.findIndex(x => x.id === t.id);
  if (idx >= 0) existing[idx] = t;
  else existing.push(t);
  localStorage.setItem('tourly-tours', JSON.stringify(existing));
}, tour);

// Screenshot the dashboard with tour
await page.goto(BASE);
await page.waitForTimeout(1000);
await page.screenshot({ path: `${OUT}/02-dashboard-with-tour.png`, fullPage: false });

// Screenshot the editor
await page.goto(`${BASE}/editor/demo-tour`);
await page.waitForTimeout(2000);
await page.screenshot({ path: `${OUT}/03-editor.png`, fullPage: false });

// Screenshot the player
await page.goto(`${BASE}/play/demo-tour`);
await page.waitForTimeout(2000);
await page.screenshot({ path: `${OUT}/04-player.png`, fullPage: false });

await browser.close();
console.log('Done! Demo tour created and screenshots saved.');
