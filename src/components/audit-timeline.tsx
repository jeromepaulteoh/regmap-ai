import { Sparkles, Check, MessageSquare, Pencil, X } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

type Event = { ts: string; actor: string; action: string; note?: string };

function pickIcon(action: string) {
  if (action.toLowerCase().startsWith("approv")) return Check;
  if (action.toLowerCase().startsWith("reject")) return X;
  if (action.toLowerCase().startsWith("revis")) return Pencil;
  if (action.toLowerCase().startsWith("comment")) return MessageSquare;
  return Sparkles;
}

function pickTone(action: string) {
  if (action.toLowerCase().startsWith("approv"))
    return "bg-approved-green-soft text-approved-green";
  if (action.toLowerCase().startsWith("reject"))
    return "bg-risk-red-soft text-risk-red";
  if (action.toLowerCase().startsWith("revis"))
    return "bg-map-amber-soft text-map-amber";
  return "bg-ai-blue-soft text-ai-blue";
}

function actorInitials(actor: string) {
  if (actor.startsWith("RegMap AI")) return "AI";
  return actor
    .split(" ")
    .map((s) => s[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
}

export function AuditTimeline({ events }: { events: Event[] }) {
  return (
    <ol className="relative space-y-3">
      <span className="absolute left-[10px] top-1 bottom-1 w-px bg-border" />
      {events.map((e, i) => {
        const Icon = pickIcon(e.action);
        const tone = pickTone(e.action);
        return (
          <li key={i} className="relative pl-7">
            <span
              className={`absolute left-0 top-0 h-[22px] w-[22px] rounded-full grid place-items-center ring-2 ring-bg-elevated ${tone}`}
            >
              <Icon className="h-3 w-3" />
            </span>
            <div className="text-[12px] leading-snug">
              <span className="font-medium text-text">{e.action}</span>
              {e.note && (
                <span className="text-text-muted"> · {e.note}</span>
              )}
            </div>
            <div className="mt-0.5 text-[10.5px] text-text-dim flex items-center gap-1.5">
              <span className="inline-flex items-center justify-center h-3.5 w-3.5 rounded-full bg-bg-card text-[8px] font-semibold text-text-muted">
                {actorInitials(e.actor)}
              </span>
              <span>{e.actor}</span>
              <span>·</span>
              <span>{formatDateTime(e.ts)}</span>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
