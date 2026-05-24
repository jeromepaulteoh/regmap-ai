"use client";

import * as React from "react";
import { ExternalLink, ScanLine, ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { lawById, PROVISIONS } from "@/lib/mock-data";

export const DocumentViewer = React.forwardRef<
  HTMLDivElement,
  { lawId: string; activeAnchor: string }
>(function DocumentViewer({ lawId, activeAnchor }, ref) {
  const law = lawById(lawId);
  const provisions = PROVISIONS.filter((p) => p.lawId === lawId);
  const anchors = React.useMemo(() => {
    const groups: Record<number, typeof provisions> = {};
    provisions.forEach((p) => {
      groups[p.page] = groups[p.page] ?? [];
      groups[p.page].push(p);
    });
    return groups;
  }, [provisions]);

  return (
    <div ref={ref} className="rounded-xl border border-border bg-bg-elevated overflow-hidden flex flex-col">
      {/* Toolbar */}
      <div className="flex items-center gap-3 px-4 h-11 border-b border-border bg-bg-card/60">
        <div className="flex items-center gap-2 min-w-0 text-[12px]">
          <ScanLine className="h-3.5 w-3.5 text-ai-blue shrink-0" />
          <span className="text-text font-medium truncate">{law.shortTitle}</span>
          {law.citationKey !== law.shortTitle && (
            <span className="text-text-dim font-mono text-[11px] shrink-0">
              {law.citationKey}
            </span>
          )}
          <span className="text-text-dim shrink-0">·</span>
          <span className="text-text-muted shrink-0">p.4–5</span>
        </div>
        <div className="ml-auto flex items-center gap-2 text-[11px] shrink-0">
          <Badge variant="green" className="gap-1.5" title="Source hash matched the government portal at ingest time">
            <ShieldCheck className="h-3 w-3" /> Verified
          </Badge>
          <a
            href={law.sourceUrl}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1 text-ai-blue hover:underline"
          >
            Open original <ExternalLink className="h-3 w-3" />
          </a>
        </div>
      </div>

      {/* Pages */}
      <div className="overflow-y-auto bg-bg p-6 flex flex-col items-center gap-6 max-h-[800px]">
        {Object.entries(anchors)
          .sort(([a], [b]) => Number(a) - Number(b))
          .map(([page, items]) => (
            <PageSheet key={page} page={Number(page)} totalPages={law.pages}>
              <h2 className="text-center text-[15px] font-semibold mb-1 tracking-wide">
                DECREE No. 53/2022/ND-CP
              </h2>
              <div className="text-center text-[11px] text-gray-500 mb-5">
                Detailing a number of articles of the Law on Cybersecurity
              </div>
              {Number(page) === 4 && (
                <h3 className="text-[13.5px] font-semibold mb-3">
                  Section 5. DATA STORAGE AND BRANCH ESTABLISHMENT IN VIETNAM
                </h3>
              )}
              <div className="text-[11px] text-gray-600 mb-2 font-medium">
                Article 26. Data to be stored in Vietnam, the duration of storage,
                and requirements for branch establishment
              </div>
              {items.map((p) => {
                const isActive = activeAnchor === p.anchor;
                return (
                  <p
                    key={p.id}
                    data-anchor={p.anchor}
                    className={`legal-prose text-[12.5px] mb-2.5 leading-[1.7] px-1.5 py-1 rounded transition ${
                      isActive ? "bg-blue-100 ring-1 ring-blue-300" : ""
                    }`}
                  >
                    {p.paragraph && (
                      <span className="font-semibold text-gray-900 mr-1.5">
                        {p.paragraph}.
                      </span>
                    )}
                    {p.text}
                  </p>
                );
              })}
              {Number(page) === 4 && (
                <table className="legal-prose w-full text-[10.5px] mt-3 border border-gray-300">
                  <thead className="bg-gray-100">
                    <tr>
                      <th className="border border-gray-300 px-2 py-1 text-left">
                        Data category
                      </th>
                      <th className="border border-gray-300 px-2 py-1 text-left">
                        Storage location
                      </th>
                      <th className="border border-gray-300 px-2 py-1 text-left">
                        Min. period
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="border border-gray-300 px-2 py-1">User personal data</td>
                      <td className="border border-gray-300 px-2 py-1">Vietnam</td>
                      <td className="border border-gray-300 px-2 py-1">24 months</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-2 py-1">Behavioural data</td>
                      <td className="border border-gray-300 px-2 py-1">Vietnam</td>
                      <td className="border border-gray-300 px-2 py-1">24 months</td>
                    </tr>
                    <tr>
                      <td className="border border-gray-300 px-2 py-1">System logs</td>
                      <td className="border border-gray-300 px-2 py-1">Vietnam</td>
                      <td className="border border-gray-300 px-2 py-1">12 months</td>
                    </tr>
                  </tbody>
                </table>
              )}
            </PageSheet>
          ))}
      </div>
    </div>
  );
});

function PageSheet({
  page,
  totalPages,
  children,
}: {
  page: number;
  totalPages: number;
  children: React.ReactNode;
}) {
  return (
    <div className="w-full max-w-[640px] bg-white text-gray-900 rounded shadow-[0_30px_60px_-25px_rgba(0,0,0,0.6)] p-8 relative">
      <div className="absolute top-2 right-3 text-[10px] text-gray-500 font-mono">
        page {page} of {totalPages}
      </div>
      {children}
      <div className="mt-6 pt-3 border-t border-gray-200 text-[9px] text-gray-500 flex justify-between">
        <span>OFFICIAL GAZETTE · SOCIALIST REPUBLIC OF VIETNAM</span>
        <span>{page}</span>
      </div>
    </div>
  );
}
