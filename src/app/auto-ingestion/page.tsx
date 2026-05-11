import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";

const platforms = [
  { name: "Instagram", status: "Connected", detail: "Posts + DMs", freq: "5m" },
  { name: "Facebook", status: "Disconnected", detail: "Pages", freq: "—" },
  { name: "X", status: "Connected", detail: "Posts", freq: "10m" },
  { name: "YouTube", status: "Connected", detail: "Comments", freq: "15m" },
  { name: "TikTok", status: "Disconnected", detail: "Videos", freq: "—" },
  { name: "Cloud Storage", status: "Connected", detail: "Uploads", freq: "1h" },
];

export default function AutoIngestionPage() {
  return (
    <div className="mx-auto w-full max-w-7xl px-4 py-8">
      <h1 className="text-2xl font-semibold tracking-tight text-ga-text">
        Auto Ingestion
      </h1>
      <p className="mt-1 text-sm text-ga-muted">
        Platform connections and continuous moderation feeds.
      </p>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {platforms.map((p) => (
          <Card key={p.name} className="bg-white">
            <CardHeader>
              <CardTitle>{p.name}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-ga-body">
                <span className="text-ga-muted">Status:</span>{" "}
                <span className="font-medium text-ga-text">{p.status}</span>
              </div>
              <div className="text-sm text-ga-body">
                <span className="text-ga-muted">Data type:</span>{" "}
                <span className="font-medium text-ga-text">{p.detail}</span>
              </div>
              <div className="text-sm text-ga-body">
                <span className="text-ga-muted">Sync:</span>{" "}
                <span className="font-medium text-ga-text">{p.freq}</span>
              </div>
              <Button className="w-full" variant={p.status === "Connected" ? "secondary" : "primary"}>
                {p.status === "Connected" ? "Analyze now" : "Connect"}
              </Button>
            </CardContent>
          </Card>
        ))}
      </section>
    </div>
  );
}

