"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { useToast } from "@/components/ui/toast";
import {
  addRun,
  ensureSeed,
  getRuns,
  type RunRecord,
} from "@/lib/storage";

type InputTab = "Manual Input" | "Auto Input" | "History";
type TextTab = "Paste Text" | "Upload File" | "Platform Sync";
type ImageTab = "Upload Image" | "Image URL" | "Platform Sync";
type VideoTab = "Upload Video" | "Video URL";
type AudioTab = "Upload Audio" | "From Video" | "Live Stream";

type RunPayload = {
  createdAt: string;
  policy: { name: string; region: string; language: string };
  inputs: {
    text: { enabled: boolean; tab: TextTab; content: string; language: string };
    image: { enabled: boolean; tab: ImageTab; url: string; ocr: boolean; objectDetection: boolean; nsfwThreshold: number };
    video: { enabled: boolean; tab: VideoTab; url: string; frameSampling: number; sceneDetection: boolean; autoExtractAudio: boolean };
    audio: { enabled: boolean; tab: AudioTab; url: string; languageMode: "Auto" | "Manual"; speakerSeparation: boolean; profanityLevel: number };
  };
  results: {
    scores: { text?: number; image?: number; video?: number; audio?: number };
    finalScore: number;
    decision: "ALLOW" | "RESTRICT" | "BLOCK";
    risk: "Low" | "Medium" | "High";
  };
};

export default function RawAnalyzerPage() {
  const router = useRouter();
  const { push } = useToast();
  const [tab, setTab] = useState<InputTab>("Manual Input");
  const [running, setRunning] = useState(false);
  const [history, setHistory] = useState<RunRecord[]>([]);

  useEffect(() => {
    ensureSeed();
    setHistory(getRuns());
  }, []);

  const [policy, setPolicy] = useState({
    name: "Standard Moderation",
    region: "India",
    language: "English",
  });

  const [textModel, setTextModel] = useState({
    enabled: true,
    tab: "Paste Text" as TextTab,
    content: "",
    language: "English",
    contentType: "Post" as "Post" | "Comment" | "DM",
    sensitivity: 50,
  });

  const [imageModel, setImageModel] = useState({
    enabled: true,
    tab: "Upload Image" as ImageTab,
    url: "",
    platformSource: "Instagram Media" as "Instagram Media" | "Facebook Photos",
    ocr: true,
    objectDetection: true,
    nsfwThreshold: 70,
  });

  const [videoModel, setVideoModel] = useState({
    enabled: false,
    tab: "Upload Video" as VideoTab,
    url: "",
    frameSampling: 3,
    sceneDetection: true,
    autoExtractAudio: false,
  });

  const [audioModel, setAudioModel] = useState({
    enabled: false,
    tab: "Upload Audio" as AudioTab,
    url: "",
    languageMode: "Auto" as "Auto" | "Manual",
    speakerSeparation: true,
    profanityLevel: 3,
  });

  const derived = useMemo(() => {
    const hasText = textModel.enabled && textModel.tab === "Paste Text" && textModel.content.trim().length > 0;
    const hasImageUrl = imageModel.enabled && imageModel.tab === "Image URL" && imageModel.url.trim().length > 0;
    const hasVideoUrl = videoModel.enabled && videoModel.tab === "Video URL" && videoModel.url.trim().length > 0;
    const hasAudioUrl = audioModel.enabled && audioModel.tab === "Upload Audio" && audioModel.url.trim().length > 0;

    const selectedModels = [
      textModel.enabled,
      imageModel.enabled,
      videoModel.enabled,
      audioModel.enabled,
    ].filter(Boolean).length;

    const inputSources = [hasText, hasImageUrl, hasVideoUrl, hasAudioUrl].filter(Boolean).length;
    const estSeconds = Math.max(0, Math.min(18, selectedModels * 4 + inputSources * 2));
    const canRun = inputSources > 0 && selectedModels > 0 && !running;

    return { hasText, hasImageUrl, hasVideoUrl, hasAudioUrl, selectedModels, inputSources, estSeconds, canRun };
  }, [audioModel, imageModel, running, textModel, videoModel]);

  function scoreForEnabled(enabled: boolean) {
    if (!enabled) return undefined;
    // keep results stable-ish and realistic
    return Math.floor(55 + Math.random() * 40);
  }

  function decide(finalScore: number) {
    if (finalScore >= 80) return { decision: "BLOCK" as const, risk: "High" as const };
    if (finalScore >= 55) return { decision: "RESTRICT" as const, risk: "Medium" as const };
    return { decision: "ALLOW" as const, risk: "Low" as const };
  }

  function run(which: "selected" | "all") {
    if (!derived.canRun) {
      push({
        tone: "danger",
        title: "Add input to run",
        description: "Provide at least one input source (text/url) for a selected model.",
      });
      return;
    }

    setRunning(true);
    push({ tone: "success", title: "Analysis started", description: "Running models (simulated)." });

    window.setTimeout(() => {
      const scores = {
        text: scoreForEnabled(textModel.enabled),
        image: scoreForEnabled(imageModel.enabled),
        video: scoreForEnabled(which === "all" ? true : videoModel.enabled),
        audio: scoreForEnabled(which === "all" ? true : audioModel.enabled),
      } as RunPayload["results"]["scores"];

      const values = Object.values(scores).filter((v): v is number => typeof v === "number");
      const finalScore = Math.round(values.reduce((a, b) => a + b, 0) / Math.max(1, values.length));
      const { decision, risk } = decide(finalScore);

      const payload: RunPayload = {
        createdAt: new Date().toISOString(),
        policy: { name: policy.name, region: policy.region, language: policy.language },
        inputs: {
          text: {
            enabled: textModel.enabled,
            tab: textModel.tab,
            content: textModel.content,
            language: textModel.language,
          },
          image: {
            enabled: imageModel.enabled,
            tab: imageModel.tab,
            url: imageModel.url,
            ocr: imageModel.ocr,
            objectDetection: imageModel.objectDetection,
            nsfwThreshold: imageModel.nsfwThreshold,
          },
          video: {
            enabled: which === "all" ? true : videoModel.enabled,
            tab: videoModel.tab,
            url: videoModel.url,
            frameSampling: videoModel.frameSampling,
            sceneDetection: videoModel.sceneDetection,
            autoExtractAudio: videoModel.autoExtractAudio,
          },
          audio: {
            enabled: which === "all" ? true : audioModel.enabled,
            tab: audioModel.tab,
            url: audioModel.url,
            languageMode: audioModel.languageMode,
            speakerSeparation: audioModel.speakerSeparation,
            profanityLevel: audioModel.profanityLevel,
          },
        },
        results: { scores, finalScore, decision, risk },
      };

      localStorage.setItem("ga:lastRun", JSON.stringify(payload));
      addRun({
        createdAt: payload.createdAt,
        inputType: [
          payload.inputs.text.enabled ? "Text" : null,
          payload.inputs.image.enabled ? "Image" : null,
          payload.inputs.video.enabled ? "Video" : null,
          payload.inputs.audio.enabled ? "Audio" : null,
        ].filter(Boolean) as any,
        finalScore: payload.results.finalScore,
        risk: payload.results.risk,
        decision: payload.results.decision,
        policy: payload.policy,
        source: "Manual",
      });
      setHistory(getRuns());
      setRunning(false);
      push({ tone: "success", title: "Analysis complete", description: `Final score ${finalScore}% · ${decision}` });
      router.push("/results");
    }, 1100);
  }

  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-semibold tracking-tight text-ga-text">
          Raw Data Analyzer
        </h1>
        <p className="text-sm text-ga-muted">
          Upload or paste raw content for AI moderation analysis.
        </p>
      </div>

      <div className="mt-6 flex flex-wrap gap-2">
        {(["Manual Input", "Auto Input", "History"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={
              tab === t
                ? "rounded-md bg-ga-navy px-3 py-2 text-sm font-medium text-white transition-colors duration-200"
                : "rounded-md bg-white px-3 py-2 text-sm font-medium text-ga-body transition-colors duration-200 hover:bg-ga-section border border-ga-card-border"
            }
          >
            {t}
          </button>
        ))}
      </div>

      {tab === "Auto Input" ? (
        <div className="mt-6 grid gap-4 lg:grid-cols-[1.65fr_1fr]">
          <Card>
            <CardHeader>
              <CardTitle>Platform Connections</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {[
                { name: "Instagram", status: "Connected", detail: "Posts + DMs", freq: "5m" },
                { name: "Facebook", status: "Connected", detail: "Pages + Photos", freq: "10m" },
                { name: "X", status: "Connected", detail: "Posts", freq: "10m" },
                { name: "YouTube", status: "Disconnected", detail: "Comments", freq: "—" },
              ].map((p) => (
                <div
                  key={p.name}
                  className="flex items-center justify-between rounded-lg border border-ga-card-border bg-white p-4"
                >
                  <div>
                    <div className="text-sm font-semibold text-ga-text">{p.name}</div>
                    <div className="mt-1 text-xs text-ga-muted">
                      {p.detail} · Sync {p.freq}
                    </div>
                  </div>
                  <Button
                    variant={p.status === "Connected" ? "secondary" : "primary"}
                    onClick={() =>
                      push({
                        tone: "neutral",
                        title: p.status === "Connected" ? "Analyze now" : "Connect",
                        description: `${p.name} action is a stub in this prototype.`,
                      })
                    }
                  >
                    {p.status === "Connected" ? "Analyze now" : "Connect"}
                  </Button>
                </div>
              ))}
              <div className="pt-2">
                <Button variant="secondary" className="w-full" onClick={() => router.push("/integrations")}>
                  Manage integrations
                </Button>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Auto Moderation Feed</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-ga-muted">
                    <tr className="border-b border-ga-card-border">
                      <th className="py-2 pr-4 font-semibold">Platform</th>
                      <th className="py-2 pr-4 font-semibold">Type</th>
                      <th className="py-2 pr-4 font-semibold">Risk</th>
                      <th className="py-2 pr-4 font-semibold">Decision</th>
                      <th className="py-2 font-semibold">Time</th>
                    </tr>
                  </thead>
                  <tbody className="text-ga-body">
                    {[
                      { platform: "Instagram", type: "Image", risk: "High", decision: "Flag", time: "2m ago" },
                      { platform: "X", type: "Text", risk: "Medium", decision: "Restrict", time: "7m ago" },
                      { platform: "Facebook", type: "Text", risk: "Low", decision: "Allow", time: "12m ago" },
                    ].map((r) => (
                      <tr key={r.platform + r.time} className="border-b border-ga-card-border/70">
                        <td className="py-3 pr-4 font-medium text-ga-text">{r.platform}</td>
                        <td className="py-3 pr-4">{r.type}</td>
                        <td className="py-3 pr-4">{r.risk}</td>
                        <td className="py-3 pr-4">{r.decision}</td>
                        <td className="py-3">{r.time}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : tab === "History" ? (
        <Card className="mt-6">
          <CardHeader>
            <CardTitle>History</CardTitle>
          </CardHeader>
          <CardContent>
            {history.length === 0 ? (
              <div className="text-sm text-ga-muted">No runs yet. Run an analysis to see it here.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="text-xs text-ga-muted">
                    <tr className="border-b border-ga-card-border">
                      <th className="py-2 pr-4 font-semibold">Run</th>
                      <th className="py-2 pr-4 font-semibold">Inputs</th>
                      <th className="py-2 pr-4 font-semibold">Score</th>
                      <th className="py-2 pr-4 font-semibold">Decision</th>
                      <th className="py-2 pr-4 font-semibold">Policy</th>
                      <th className="py-2 font-semibold">Time</th>
                    </tr>
                  </thead>
                  <tbody className="text-ga-body">
                    {history.map((h) => (
                      <tr key={h.id} className="border-b border-ga-card-border/70">
                        <td className="py-3 pr-4 font-medium text-ga-text">{h.id}</td>
                        <td className="py-3 pr-4">{h.inputType.join(", ")}</td>
                        <td className="py-3 pr-4">{h.finalScore}%</td>
                        <td className="py-3 pr-4">{h.decision}</td>
                        <td className="py-3 pr-4">{h.policy.name}</td>
                        <td className="py-3">{new Date(h.createdAt).toLocaleString()}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </CardContent>
        </Card>
      ) : (
        <>
          <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr_0.9fr]">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Text Model</CardTitle>
                  <span className="text-xs text-ga-muted">
                    {derived.hasText ? "Ready" : "Empty"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  {(["Paste Text", "Upload File", "Platform Sync"] as const).map((t) => (
                    <button
                      key={t}
                      className={
                        textModel.tab === t
                          ? "rounded-md bg-ga-navy px-3 py-1.5 text-xs font-semibold text-white"
                          : "rounded-md border border-ga-card-border bg-white px-3 py-1.5 text-xs font-semibold text-ga-body hover:bg-ga-section transition-colors duration-200"
                      }
                      onClick={() => setTextModel((p) => ({ ...p, tab: t }))}
                      type="button"
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {textModel.tab === "Paste Text" ? (
                  <textarea
                    value={textModel.content}
                    onChange={(e) =>
                      setTextModel((p) => ({ ...p, content: e.target.value }))
                    }
                    className="h-28 w-full resize-none rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-text placeholder:text-ga-muted"
                    placeholder="Paste your text content here…"
                  />
                ) : textModel.tab === "Upload File" ? (
                  <div className="rounded-lg border border-dashed border-ga-border bg-white p-6 text-center">
                    <div className="text-sm font-medium text-ga-body">Upload a text file</div>
                    <div className="mt-1 text-xs text-ga-muted">CSV, TXT, JSON (stub)</div>
                    <Button
                      className="mt-3"
                      variant="secondary"
                      onClick={() =>
                        push({
                          tone: "neutral",
                          title: "Upload file",
                          description: "File upload is a stub in this prototype.",
                        })
                      }
                    >
                      Browse Files
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2 rounded-lg border border-ga-card-border bg-white p-4">
                    <div className="text-sm font-semibold text-ga-text">Platform Sources</div>
                    {["Instagram Media", "Facebook Photos"].map((s) => (
                      <button
                        key={s}
                        className="w-full rounded-md border border-ga-card-border bg-ga-section px-3 py-2 text-left text-sm text-ga-body hover:bg-white transition-colors duration-200"
                        onClick={() =>
                          push({
                            tone: "neutral",
                            title: "Platform sync",
                            description: `Connecting ${s} (stub).`,
                          })
                        }
                        type="button"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                <div>
                  <label className="text-xs font-semibold text-ga-muted">Language</label>
                  <select
                    value={textModel.language}
                    onChange={(e) => {
                      setTextModel((p) => ({ ...p, language: e.target.value }));
                      setPolicy((p) => ({ ...p, language: e.target.value }));
                    }}
                    className="mt-1 w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-text"
                  >
                    <option>English</option>
                    <option>Hindi</option>
                    <option>Spanish</option>
                  </select>
                </div>
                <div>
                  <div className="text-xs font-semibold text-ga-muted">Content Type</div>
                  <div className="mt-2 flex rounded-md border border-ga-card-border bg-white p-1">
                    {["Post", "Comment", "DM"].map((x) => (
                      <button
                        key={x}
                        className={
                          x === textModel.contentType
                            ? "flex-1 rounded-md bg-[color-mix(in_oklab,var(--ga-navy)_70%,white)] px-3 py-1.5 text-xs font-semibold text-white"
                            : "flex-1 rounded-md px-3 py-1.5 text-xs font-semibold text-ga-body hover:bg-ga-section"
                        }
                        type="button"
                        onClick={() =>
                          setTextModel((p) => ({ ...p, contentType: x as any }))
                        }
                      >
                        {x}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <div className="font-semibold text-ga-muted">
                      Sensitivity: {textModel.sensitivity}%
                    </div>
                    <div className="text-ga-muted">
                      {derived.hasText ? "Input" : "No input"}
                    </div>
                  </div>
                  <input
                    type="range"
                    className="mt-2 w-full"
                    value={textModel.sensitivity}
                    onChange={(e) =>
                      setTextModel((p) => ({ ...p, sensitivity: Number(e.target.value) }))
                    }
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Image Model</CardTitle>
                  <span className="text-xs text-ga-muted">
                    {derived.hasImageUrl ? "Ready" : "Empty"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  {(["Upload Image", "Image URL", "Platform Sync"] as const).map((t) => (
                    <button
                      key={t}
                      className={
                        imageModel.tab === t
                          ? "rounded-md bg-ga-navy px-3 py-1.5 text-xs font-semibold text-white"
                          : "rounded-md border border-ga-card-border bg-white px-3 py-1.5 text-xs font-semibold text-ga-body hover:bg-ga-section transition-colors duration-200"
                      }
                      onClick={() => setImageModel((p) => ({ ...p, tab: t }))}
                      type="button"
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {imageModel.tab === "Upload Image" ? (
                  <div className="rounded-lg border border-dashed border-ga-border bg-white p-6 text-center">
                    <div className="text-sm font-medium text-ga-body">Upload JPG, PNG, or GIF</div>
                    <div className="mt-1 text-xs text-ga-muted">Browse Files (stub)</div>
                    <Button
                      className="mt-3"
                      variant="secondary"
                      onClick={() =>
                        push({
                          tone: "neutral",
                          title: "Upload image",
                          description: "Image upload is a stub in this prototype.",
                        })
                      }
                    >
                      Browse Files
                    </Button>
                  </div>
                ) : imageModel.tab === "Image URL" ? (
                  <input
                    value={imageModel.url}
                    onChange={(e) => setImageModel((p) => ({ ...p, url: e.target.value }))}
                    className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-text placeholder:text-ga-muted"
                    placeholder="Paste image URL…"
                  />
                ) : (
                  <div className="space-y-2 rounded-lg border border-ga-card-border bg-white p-4">
                    {(["Instagram Media", "Facebook Photos"] as const).map((s) => (
                      <button
                        key={s}
                        className={
                          imageModel.platformSource === s
                            ? "w-full rounded-md bg-ga-navy px-3 py-2 text-left text-sm font-semibold text-white"
                            : "w-full rounded-md border border-ga-card-border bg-ga-section px-3 py-2 text-left text-sm text-ga-body hover:bg-white transition-colors duration-200"
                        }
                        onClick={() => setImageModel((p) => ({ ...p, platformSource: s }))}
                        type="button"
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                )}

                <div className="grid gap-2">
                  {[
                    { label: "OCR (Text Detection)", on: true },
                    { label: "Object Detection", on: true },
                  ].map((x) => (
                    <label
                      key={x.label}
                      className="flex items-center justify-between rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-body"
                    >
                      <span>{x.label}</span>
                      <input
                        type="checkbox"
                        checked={x.label.startsWith("OCR") ? imageModel.ocr : imageModel.objectDetection}
                        onChange={(e) =>
                          setImageModel((p) =>
                            x.label.startsWith("OCR")
                              ? { ...p, ocr: e.target.checked }
                              : { ...p, objectDetection: e.target.checked },
                          )
                        }
                      />
                    </label>
                  ))}
                </div>
                <div>
                  <div className="text-xs font-semibold text-ga-muted">
                    NSFW Threshold: {imageModel.nsfwThreshold}%
                  </div>
                  <input
                    type="range"
                    className="mt-2 w-full"
                    value={imageModel.nsfwThreshold}
                    onChange={(e) =>
                      setImageModel((p) => ({ ...p, nsfwThreshold: Number(e.target.value) }))
                    }
                  />
                </div>
              </CardContent>
            </Card>

            <div className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Analysis Summary</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-ga-body">
                  <div className="text-xs text-ga-muted">Pre-run configuration overview</div>
                  <div className="flex items-center justify-between">
                    <span className="text-ga-muted">Models Selected</span>
                    <span className="font-semibold text-ga-text">{derived.selectedModels} / 4</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ga-muted">Input Sources</span>
                    <span className="font-semibold text-ga-text">{derived.inputSources}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ga-muted">Est. Processing</span>
                    <span className="font-semibold text-ga-text">{derived.estSeconds}s</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Execution Details</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-ga-body">
                  <div className="flex items-center justify-between">
                    <span className="text-ga-muted">Mode</span>
                    <span className="font-semibold text-ga-text">Parallel</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ga-muted">Active Models</span>
                    <span className="font-semibold text-ga-text">{derived.selectedModels} / 4</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ga-muted">Est. Time</span>
                    <span className="font-semibold text-ga-text">{derived.estSeconds}s</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Policy Applied</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm text-ga-body">
                  <div className="flex items-center justify-between">
                    <span className="text-ga-muted">Policy</span>
                    <span className="font-semibold text-ga-text">{policy.name}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ga-muted">Region</span>
                    <span className="font-semibold text-ga-text">{policy.region}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-ga-muted">Language</span>
                    <span className="font-semibold text-ga-text">{policy.language}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mt-4 grid gap-4 lg:grid-cols-[1fr_1fr_0.9fr]">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Video Model</CardTitle>
                  <span className="text-xs text-ga-muted">
                    {derived.hasVideoUrl ? "Ready" : "Empty"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  {(["Upload Video", "Video URL"] as const).map((t) => (
                    <button
                      key={t}
                      className={
                        videoModel.tab === t
                          ? "rounded-md bg-ga-navy px-3 py-1.5 text-xs font-semibold text-white"
                          : "rounded-md border border-ga-card-border bg-white px-3 py-1.5 text-xs font-semibold text-ga-body hover:bg-ga-section transition-colors duration-200"
                      }
                      type="button"
                      onClick={() => setVideoModel((p) => ({ ...p, tab: t }))}
                    >
                      {t}
                    </button>
                  ))}
                </div>
                {videoModel.tab === "Video URL" ? (
                  <>
                    <input
                      value={videoModel.url}
                      onChange={(e) => setVideoModel((p) => ({ ...p, url: e.target.value, enabled: true }))}
                      className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-text placeholder:text-ga-muted"
                      placeholder="https://youtube.com/watch?v=…"
                    />
                    <div className="text-xs text-ga-muted">Supports YouTube, Reels, Shorts (stub)</div>
                    <div>
                      <div className="text-xs font-semibold text-ga-muted">
                        Frame Sampling: Every {videoModel.frameSampling} seconds
                      </div>
                      <input
                        type="range"
                        className="mt-2 w-full"
                        min={1}
                        max={10}
                        value={videoModel.frameSampling}
                        onChange={(e) =>
                          setVideoModel((p) => ({ ...p, frameSampling: Number(e.target.value) }))
                        }
                      />
                    </div>
                    <label className="flex items-center justify-between rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-body">
                      <span>Scene Detection</span>
                      <input
                        type="checkbox"
                        checked={videoModel.sceneDetection}
                        onChange={(e) =>
                          setVideoModel((p) => ({ ...p, sceneDetection: e.target.checked }))
                        }
                      />
                    </label>
                    <label className="flex items-center justify-between rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-body">
                      <span>Auto-Extract Audio</span>
                      <input
                        type="checkbox"
                        checked={videoModel.autoExtractAudio}
                        onChange={(e) =>
                          setVideoModel((p) => ({ ...p, autoExtractAudio: e.target.checked }))
                        }
                      />
                    </label>
                  </>
                ) : (
                  <div className="rounded-lg border border-dashed border-ga-border bg-white p-8 text-center">
                    <div className="text-sm font-medium text-ga-body">Upload Video</div>
                    <div className="mt-1 text-xs text-ga-muted">Upload is a stub in this prototype.</div>
                    <Button
                      className="mt-3"
                      variant="secondary"
                      onClick={() =>
                        push({
                          tone: "neutral",
                          title: "Upload video",
                          description: "Video upload is a stub in this prototype.",
                        })
                      }
                    >
                      Browse Files
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Audio Model</CardTitle>
                  <span className="text-xs text-ga-muted">
                    {derived.hasAudioUrl ? "Ready" : "Empty"}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="flex gap-2">
                  {(["Upload Audio", "From Video", "Live Stream"] as const).map((t) => (
                    <button
                      key={t}
                      className={
                        audioModel.tab === t
                          ? "rounded-md bg-ga-navy px-3 py-1.5 text-xs font-semibold text-white"
                          : "rounded-md border border-ga-card-border bg-white px-3 py-1.5 text-xs font-semibold text-ga-body hover:bg-ga-section transition-colors duration-200"
                      }
                      type="button"
                      onClick={() => setAudioModel((p) => ({ ...p, tab: t }))}
                    >
                      {t}
                    </button>
                  ))}
                </div>

                {audioModel.tab === "Upload Audio" ? (
                  <>
                    <input
                      value={audioModel.url}
                      onChange={(e) => setAudioModel((p) => ({ ...p, url: e.target.value, enabled: true }))}
                      className="w-full rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-text placeholder:text-ga-muted"
                      placeholder="Paste audio URL…"
                    />
                    <div className="rounded-md border border-ga-card-border bg-white p-1">
                      <div className="grid grid-cols-2 gap-1">
                        {(["Auto", "Manual"] as const).map((x) => (
                          <button
                            key={x}
                            type="button"
                            className={
                              audioModel.languageMode === x
                                ? "rounded-md bg-[color-mix(in_oklab,var(--ga-navy)_70%,white)] px-3 py-1.5 text-xs font-semibold text-white"
                                : "rounded-md px-3 py-1.5 text-xs font-semibold text-ga-body hover:bg-ga-section"
                            }
                            onClick={() => setAudioModel((p) => ({ ...p, languageMode: x }))}
                          >
                            {x}
                          </button>
                        ))}
                      </div>
                    </div>
                    <label className="flex items-center justify-between rounded-md border border-ga-card-border bg-white px-3 py-2 text-sm text-ga-body">
                      <span>Speaker Separation</span>
                      <input
                        type="checkbox"
                        checked={audioModel.speakerSeparation}
                        onChange={(e) =>
                          setAudioModel((p) => ({ ...p, speakerSeparation: e.target.checked }))
                        }
                      />
                    </label>
                    <div>
                      <div className="text-xs font-semibold text-ga-muted">
                        Profanity Detection: Level {audioModel.profanityLevel}
                      </div>
                      <input
                        type="range"
                        className="mt-2 w-full"
                        min={1}
                        max={5}
                        value={audioModel.profanityLevel}
                        onChange={(e) =>
                          setAudioModel((p) => ({ ...p, profanityLevel: Number(e.target.value) }))
                        }
                      />
                    </div>
                  </>
                ) : audioModel.tab === "From Video" ? (
                  <div className="rounded-lg border border-ga-card-border bg-white p-4 text-sm text-ga-body">
                    <div className="font-semibold text-ga-text">Audio will be extracted from video input</div>
                    <div className="mt-1 text-xs text-ga-muted">Link to Video Model (stub)</div>
                    <Button
                      className="mt-3"
                      variant="secondary"
                      onClick={() =>
                        push({
                          tone: "neutral",
                          title: "From video",
                          description: "Enable Video URL and extraction (stub).",
                        })
                      }
                    >
                      Link to Video Model
                    </Button>
                  </div>
                ) : (
                  <div className="rounded-lg border border-dashed border-ga-border bg-white p-8 text-center">
                    <div className="text-sm font-medium text-ga-body">Live stream</div>
                    <div className="mt-1 text-xs text-ga-muted">Streaming input is a stub in this prototype.</div>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="hidden lg:block" />
          </section>

          <div className="sticky bottom-0 mt-6 border-t border-ga-card-border bg-ga-section/95 backdrop-blur">
            <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-4 py-3">
              <div className="text-xs text-ga-muted">
                {derived.inputSources > 0 ? "Input ready" : "No input"}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  onClick={() =>
                    push({
                      tone: "neutral",
                      title: "Template saved",
                      description: "Saved execution settings (stub).",
                    })
                  }
                >
                  Save as Template
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    run("selected");
                  }}
                  disabled={!derived.canRun}
                >
                  {running ? "Running…" : "Run Selected Models"}
                </Button>
                <Button
                  onClick={() => {
                    run("all");
                  }}
                  disabled={!derived.canRun}
                >
                  {running ? "Running…" : "Run All Models"}
                </Button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

