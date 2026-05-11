export type OperatingMode = "government" | "enterprise" | "personal";

export type AlertItem = {
  id: string;
  title: string;
  description: string;
  createdAt: string;
  read: boolean;
  severity: "low" | "medium" | "high";
};

export type UserProfile = {
  name: string;
  email: string;
  role: "Admin" | "Moderator" | "Analyst";
  mode: OperatingMode;
  workspace: string;
};

export type Policy = {
  id: string;
  name: string;
  description: string;
  active: boolean;
  risk: "Low" | "Medium" | "High";
  tags: Array<"Text" | "Image" | "Video" | "Audio">;
  accuracy: number;
  rulesCount: number;
  createdAt: string;
  updatedAt: string;
};

export type RunRecord = {
  id: string;
  createdAt: string;
  inputType: Array<"Text" | "Image" | "Video" | "Audio">;
  finalScore: number;
  risk: "Low" | "Medium" | "High";
  decision: "ALLOW" | "RESTRICT" | "BLOCK";
  policy: { name: string; region: string; language: string };
  source: string;
};

const KEY = {
  profile: "ga:profile",
  alerts: "ga:alerts",
  policies: "ga:policies",
  runs: "ga:runs",
  lastRun: "ga:lastRun",
} as const;

function nowIso() {
  return new Date().toISOString();
}

function uid(prefix: string) {
  return `${prefix}-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function readJson<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  const raw = window.localStorage.getItem(key);
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function ensureSeed() {
  if (typeof window === "undefined") return;

  const existingProfile = window.localStorage.getItem(KEY.profile);
  if (!existingProfile) {
    const profile: UserProfile = {
      name: "Guardian Admin",
      email: "admin@guardian.ai",
      role: "Admin",
      mode: "enterprise",
      workspace: "Production Workspace",
    };
    writeJson(KEY.profile, profile);
  }

  const existingAlerts = window.localStorage.getItem(KEY.alerts);
  if (!existingAlerts) {
    const alerts: AlertItem[] = [
      {
        id: uid("AL"),
        title: "High-risk spike detected",
        description: "High-risk content increased 18% in the last hour.",
        createdAt: nowIso(),
        read: false,
        severity: "high",
      },
      {
        id: uid("AL"),
        title: "Integration health",
        description: "TikTok connector is reporting intermittent timeouts.",
        createdAt: nowIso(),
        read: false,
        severity: "medium",
      },
    ];
    writeJson(KEY.alerts, alerts);
  }

  const existingPolicies = window.localStorage.getItem(KEY.policies);
  if (!existingPolicies) {
    const base: Policy[] = [
      {
        id: uid("POL"),
        name: "Hate Speech Detection",
        description: "Detects and blocks hate speech content",
        active: true,
        risk: "High",
        tags: ["Text", "Image"],
        accuracy: 84,
        rulesCount: 12,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      },
      {
        id: uid("POL"),
        name: "NSFW Content Filter",
        description: "Identifies and flags NSFW content",
        active: true,
        risk: "High",
        tags: ["Image", "Video"],
        accuracy: 91,
        rulesCount: 8,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      },
      {
        id: uid("POL"),
        name: "Spam & Fraud Detection",
        description: "Automated spam pattern recognition",
        active: true,
        risk: "Medium",
        tags: ["Text"],
        accuracy: 86,
        rulesCount: 15,
        createdAt: nowIso(),
        updatedAt: nowIso(),
      },
    ];
    writeJson(KEY.policies, base);
  }

  const existingRuns = window.localStorage.getItem(KEY.runs);
  if (!existingRuns) {
    writeJson<RunRecord[]>(KEY.runs, []);
  }
}

export function getProfile(): UserProfile {
  return readJson<UserProfile>(KEY.profile, {
    name: "Guardian Admin",
    email: "admin@guardian.ai",
    role: "Admin",
    mode: "enterprise",
    workspace: "Production Workspace",
  });
}

export function setProfile(next: UserProfile) {
  writeJson(KEY.profile, next);
}

export function getAlerts(): AlertItem[] {
  return readJson<AlertItem[]>(KEY.alerts, []);
}

export function setAlerts(next: AlertItem[]) {
  writeJson(KEY.alerts, next);
}

export function markAllAlertsRead() {
  const next = getAlerts().map((a) => ({ ...a, read: true }));
  setAlerts(next);
  return next;
}

export function getPolicies(): Policy[] {
  return readJson<Policy[]>(KEY.policies, []);
}

export function savePolicy(input: Omit<Policy, "id" | "createdAt" | "updatedAt"> & { id?: string }) {
  const prev = getPolicies();
  const now = nowIso();
  if (input.id) {
    const next = prev.map((p) =>
      p.id === input.id ? { ...p, ...input, updatedAt: now } : p,
    );
    setPolicies(next);
    return next;
  }
  const created: Policy = {
    id: uid("POL"),
    createdAt: now,
    updatedAt: now,
    ...input,
  };
  const next = [created, ...prev];
  setPolicies(next);
  return next;
}

export function setPolicies(next: Policy[]) {
  writeJson(KEY.policies, next);
}

export function getRuns(): RunRecord[] {
  return readJson<RunRecord[]>(KEY.runs, []);
}

export function addRun(r: Omit<RunRecord, "id">) {
  const prev = getRuns();
  const next: RunRecord[] = [{ ...r, id: uid("RUN") }, ...prev].slice(0, 200);
  writeJson(KEY.runs, next);
  return next;
}

export function setLastRun(raw: unknown) {
  writeJson(KEY.lastRun, raw);
}

export function getLastRun<T = unknown>(): T | null {
  return readJson<T | null>(KEY.lastRun, null);
}

