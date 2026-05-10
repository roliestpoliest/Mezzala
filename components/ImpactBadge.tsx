import { Badge } from "@/components/ui/badge";
import type { ImpactBucket } from "@/lib/score";

const TONES = { 1: "low", 2: "med", 3: "high" } as const;
const LABELS = { 1: "Low", 2: "Medium", 3: "High" } as const;

export function ImpactBadge({ score, reason }: { score: ImpactBucket; reason?: string }) {
  return (
    <Badge tone={TONES[score]} title={reason}>
      <span
        className="size-1.5 rounded-full bg-current"
        style={{ backgroundColor: "currentColor" }}
      />
      {LABELS[score]}
    </Badge>
  );
}
