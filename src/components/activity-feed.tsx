import { CheckCircle2, FileSearch, Sparkles, AlertTriangle, ScanLine } from "lucide-react";

type Item = {
  ts: string;
  icon: React.ElementType;
  tone: "ai" | "amber" | "green" | "red";
  text: React.ReactNode;
};

const ITEMS: Item[] = [
  {
    ts: "11:14",
    icon: Sparkles,
    tone: "ai",
    text: (
      <>
        <b>Mapping Engine</b> · 3 new suggestions on{" "}
        <span className="text-text">Decree 53/2022 Art. 26</span> →{" "}
        <span className="text-map-amber">P6.2</span>,{" "}
        <span className="text-map-amber">P7.3</span>,{" "}
        <span className="text-map-amber">P7.5</span>
      </>
    ),
  },
  {
    ts: "10:42",
    icon: ScanLine,
    tone: "ai",
    text: (
      <>
        <b>Document Processing</b> · OCR completed on{" "}
        <span className="text-text">PDPD Decree 13/2023</span> · 44 pages · CER 2.8%
      </>
    ),
  },
  {
    ts: "10:31",
    icon: FileSearch,
    tone: "ai",
    text: (
      <>
        <b>Evidence Discovery</b> · 8 candidate provisions surfaced under taxonomy{" "}
        <span className="text-text">cross-border-transfer</span>
      </>
    ),
  },
  {
    ts: "09:18",
    icon: AlertTriangle,
    tone: "amber",
    text: (
      <>
        <b>Cross-jurisdiction comparator</b> · VN P7.5 diverges from SG/ID/TH benchmarks — flagged for lawyer review
      </>
    ),
  },
  {
    ts: "08:50",
    icon: CheckCircle2,
    tone: "green",
    text: (
      <>
        <b>Raphael Lim</b> approved 4 mappings on{" "}
        <span className="text-text">SG PDPA</span> · audit trail updated
      </>
    ),
  },
];

const toneClasses = {
  ai: "bg-ai-blue-soft text-ai-blue",
  amber: "bg-map-amber-soft text-map-amber",
  green: "bg-approved-green-soft text-approved-green",
  red: "bg-risk-red-soft text-risk-red",
};

export function ActivityFeed() {
  return (
    <ul className="space-y-3">
      {ITEMS.map((it, i) => {
        const Icon = it.icon;
        return (
          <li key={i} className="flex gap-3 items-start">
            <div
              className={`mt-0.5 h-7 w-7 shrink-0 rounded-md grid place-items-center ${toneClasses[it.tone]}`}
            >
              <Icon className="h-3.5 w-3.5" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-[12.5px] text-text-muted leading-relaxed">
                {it.text}
              </div>
              <div className="text-[10.5px] text-text-dim mt-0.5">{it.ts}</div>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
