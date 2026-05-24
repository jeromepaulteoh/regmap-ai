"use client";

import * as React from "react";
import { Badge } from "@/components/ui/badge";
import { DocumentViewer } from "@/components/document-viewer";
import { AnalysisSidebar } from "@/components/analysis-sidebar";
import { AgentTrace } from "@/components/agent-trace";
import { ProvisionGraph } from "@/components/provision-graph";
import { useReviewStore } from "@/components/review-store";
import { provisionById } from "@/lib/mock-data";

const HERO_LAW_ID = "vn-decree-53";

export default function ReviewPage() {
  const { mappings } = useReviewStore();
  const docRef = React.useRef<HTMLDivElement>(null);
  const [activeAnchor, setActiveAnchor] = React.useState("art-26-p2");
  const [activeMappingId, setActiveMappingId] = React.useState<string | null>(null);

  const heroMappingIds = mappings
    .filter((m) => {
      const p = provisionById(m.provisionId);
      return p.lawId === HERO_LAW_ID;
    })
    .map((m) => m.id);

  const onCitationClick = (anchor: string) => {
    setActiveAnchor(anchor);
    // give DOM a tick to apply the highlight class
    requestAnimationFrame(() => {
      const el = document.querySelector<HTMLElement>(
        `[data-anchor="${anchor}"]`,
      );
      if (!el) return;
      el.scrollIntoView({ behavior: "smooth", block: "center" });
      el.classList.remove("citation-flash");
      void el.offsetWidth;
      el.classList.add("citation-flash");
    });
  };

  return (
    <div className="space-y-4 h-full">
      <div className="flex items-end justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-[26px] font-semibold tracking-tight">
            Document Review
          </h1>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="ai">🇻🇳 Vietnam</Badge>
          <Badge variant="outline">Decree 53/2022/ND-CP</Badge>
          <Badge variant="amber">{heroMappingIds.filter((id) => mappings.find((m) => m.id === id)?.state !== "approved").length} pending</Badge>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[minmax(0,1fr)_440px] gap-4">
        <DocumentViewer
          ref={docRef}
          lawId={HERO_LAW_ID}
          activeAnchor={activeAnchor}
        />
        <AnalysisSidebar
          mappingIds={heroMappingIds}
          onCitationClick={onCitationClick}
          onActiveChange={setActiveMappingId}
        />
      </div>

      {activeMappingId && (
        <>
          <AgentTrace mappingId={activeMappingId} />
          <ProvisionGraph mappingId={activeMappingId} />
        </>
      )}
    </div>
  );
}
