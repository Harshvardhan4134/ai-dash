import type { OperatingMode } from "@/components/ModeSwitch";

export type TierPlan = {
  name: string;
  tagline: string;
  seats: string;
  accounts: string;
  scans: string;
  highlights: string[];
};

export function tierPlan(mode: OperatingMode): TierPlan {
  if (mode === "government") {
    return {
      name: "Government",
      tagline: "Agency-grade policy enforcement, cross-channel monitoring, and audit-ready telemetry.",
      seats: "Unlimited agency seats",
      accounts: "Unlimited official + partner channels",
      scans: "200K+ scans / mo (pooled)",
      highlights: [
        "National threat correlation",
        "Classified-adjacent routing (simulated)",
        "SAR / escalation workflows",
      ],
    };
  }
  if (mode === "enterprise") {
    return {
      name: "Enterprise",
      tagline: "Brand safety, fraud signals, and automated enforcement across your owned channels.",
      seats: "Up to 10 seats",
      accounts: "Unlimited connected accounts",
      scans: "200,000 scans / mo",
      highlights: [
        "Deepfake image scanning",
        "Brand safety manager",
        "24/7 escalation paths",
      ],
    };
  }
  return {
    name: "Individual",
    tagline: "Essential moderation for creators — lightweight, fast, and easy to understand.",
    seats: "1 admin seat",
    accounts: "Up to 3 accounts connected",
    scans: "10,000 scans / mo",
    highlights: ["Basic fraud alerts", "Email support", "Safe mode defaults"],
  };
}

export function overviewKpis(mode: OperatingMode) {
  if (mode === "government") {
    return [
      { label: "Total Content Monitored", value: "2.14M", hint: "Last 24h · national scope" },
      { label: "National Threat Alerts", value: "18", hint: "High severity · triaged" },
      { label: "Active Surveillance Models", value: "4/4", hint: "All online · redundant" },
      { label: "Region Risk Index", value: "74/100", hint: "Weighted composite" },
    ];
  }
  if (mode === "enterprise") {
    return [
      { label: "Total Content Processed", value: "482K", hint: "Last 24h · owned channels" },
      { label: "Policy Violations", value: "1,942", hint: "Auto + human review" },
      { label: "Active AI Models", value: "4/4", hint: "Healthy · SLA met" },
      { label: "Brand Safety Score", value: "92", hint: "Stable vs last week" },
    ];
  }
  return [
    { label: "Content Scanned", value: "8,201", hint: "This week · personal scope" },
    { label: "Safety Alerts", value: "14", hint: "Actionable items" },
    { label: "Protection Status", value: "Enabled", hint: "Safe mode on" },
    { label: "Device Risk Level", value: "Low", hint: "No active threats" },
  ];
}

export function chartSeries(mode: OperatingMode) {
  if (mode === "government") {
    return {
      byChannel: [
        { label: "Open web", value: 38 },
        { label: "Social", value: 27 },
        { label: "Broadcast", value: 18 },
        { label: "Messaging", value: 17 },
      ],
      trend: [42, 44, 41, 46, 48, 51, 49, 53, 55, 58, 56, 60],
      riskSplit: { high: 22, medium: 35, low: 43 },
    };
  }
  if (mode === "enterprise") {
    return {
      byChannel: [
        { label: "Web", value: 33 },
        { label: "Social", value: 31 },
        { label: "App UGC", value: 22 },
        { label: "Ads", value: 14 },
      ],
      trend: [28, 30, 29, 32, 35, 34, 36, 38, 40, 39, 41, 43],
      riskSplit: { high: 14, medium: 32, low: 54 },
    };
  }
  return {
    byChannel: [
      { label: "Instagram", value: 40 },
      { label: "YouTube", value: 26 },
      { label: "X", value: 18 },
      { label: "Other", value: 16 },
    ],
    trend: [12, 14, 13, 15, 16, 18, 17, 19, 20, 21, 20, 22],
    riskSplit: { high: 8, medium: 24, low: 68 },
  };
}

export type IntegrationSourceRow = {
  name: string;
  detail: string;
  status: "Connected" | "Disconnected";
};

export function integrationSourceRows(mode: OperatingMode): IntegrationSourceRow[] {
  if (mode === "government") {
    return [
      { name: "National Open Data Hub", detail: "Signed REST + HMAC", status: "Connected" },
      { name: "Partner Agency Mesh", detail: "Cross-domain federation", status: "Connected" },
      { name: "Broadcast Ingest", detail: "MPEG-TS + transcript stream", status: "Connected" },
      { name: "Classified Adjacent Vault", detail: "Air-gapped export (simulated)", status: "Disconnected" },
    ];
  }
  if (mode === "enterprise") {
    return [
      { name: "Website CMS", detail: "WordPress API", status: "Connected" },
      { name: "Mobile App", detail: "REST API", status: "Connected" },
      { name: "Cloud Storage", detail: "AWS S3", status: "Disconnected" },
      { name: "Custom API", detail: "GraphQL", status: "Disconnected" },
    ];
  }
  return [
    { name: "Link-in-bio site", detail: "Static + form posts", status: "Connected" },
    { name: "Phone gallery sync", detail: "On-device connector", status: "Disconnected" },
    { name: "Email forwarding", detail: "IMAP bridge", status: "Connected" },
    { name: "Creator API", detail: "Scoped personal token", status: "Disconnected" },
  ];
}

export function integrationSourcesTitle(mode: OperatingMode) {
  if (mode === "government") return "Agency & partner connectors";
  if (mode === "enterprise") return "Enterprise sources";
  return "Personal workspaces";
}

export function integrationQuickStats(mode: OperatingMode) {
  if (mode === "government") {
    return [
      { label: "Active Connections", value: "28", hint: "Official + partner feeds" },
      { label: "API Health", value: "99.97%", hint: "Cross-agency mesh" },
      { label: "Active Webhooks", value: "9", hint: "SAR + escalation hooks" },
      { label: "Data Synced Today", value: "1.02M", hint: "National scope (24h)" },
    ];
  }
  if (mode === "enterprise") {
    return [
      { label: "Active Connections", value: "12", hint: "2 pending setup" },
      { label: "API Health", value: "99.8%", hint: "All systems operational" },
      { label: "Active Webhooks", value: "2", hint: "1 inactive" },
      { label: "Data Synced Today", value: "24.7K", hint: "+18% vs yesterday" },
    ];
  }
  return [
    { label: "Active Connections", value: "3", hint: "Starter tier limit" },
    { label: "API Health", value: "99.4%", hint: "Personal workspace" },
    { label: "Active Webhooks", value: "1", hint: "Email + mobile push" },
    { label: "Data Synced Today", value: "1.8K", hint: "Creator channels" },
  ];
}
