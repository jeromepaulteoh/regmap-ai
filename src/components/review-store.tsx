"use client";

import * as React from "react";
import {
  MAPPINGS as INITIAL_MAPPINGS,
  type Mapping,
  type ReviewState,
} from "@/lib/mock-data";

type AuditEvent = {
  ts: string;
  actor: string;
  action: string;
  note?: string;
};

type Action =
  | { type: "APPROVE"; id: string }
  | { type: "REJECT"; id: string; reason?: string }
  | { type: "REVISE"; id: string; note?: string }
  | { type: "COMMENT"; id: string; note: string };

type Ctx = {
  mappings: Mapping[];
  approve: (id: string) => void;
  reject: (id: string, reason?: string) => void;
  revise: (id: string, note?: string) => void;
  comment: (id: string, note: string) => void;
};

const ReviewContext = React.createContext<Ctx | null>(null);

function reducer(state: Mapping[], action: Action): Mapping[] {
  const idx = state.findIndex((m) => m.id === action.id);
  if (idx < 0) return state;
  const m = state[idx];
  const ts = new Date().toISOString();
  let next: Mapping = m;
  switch (action.type) {
    case "APPROVE":
      next = {
        ...m,
        state: "approved" as ReviewState,
        approvedAt: ts,
        auditTrail: [
          ...m.auditTrail,
          {
            ts,
            actor: "Raphael Lim",
            action: "Approved AI suggestion",
          } satisfies AuditEvent,
        ],
      };
      break;
    case "REJECT":
      next = {
        ...m,
        state: "rejected" as ReviewState,
        auditTrail: [
          ...m.auditTrail,
          {
            ts,
            actor: "Raphael Lim",
            action: "Rejected AI suggestion",
            note: action.reason,
          },
        ],
      };
      break;
    case "REVISE":
      next = {
        ...m,
        state: "revised" as ReviewState,
        auditTrail: [
          ...m.auditTrail,
          { ts, actor: "Raphael Lim", action: "Revised mapping", note: action.note },
        ],
      };
      break;
    case "COMMENT":
      next = {
        ...m,
        auditTrail: [
          ...m.auditTrail,
          { ts, actor: "Raphael Lim", action: "Comment", note: action.note },
        ],
      };
      break;
  }
  const out = state.slice();
  out[idx] = next;
  return out;
}

export function ReviewStoreProvider({ children }: { children: React.ReactNode }) {
  const [mappings, dispatch] = React.useReducer(reducer, INITIAL_MAPPINGS);
  const value: Ctx = {
    mappings,
    approve: (id) => dispatch({ type: "APPROVE", id }),
    reject: (id, reason) => dispatch({ type: "REJECT", id, reason }),
    revise: (id, note) => dispatch({ type: "REVISE", id, note }),
    comment: (id, note) => dispatch({ type: "COMMENT", id, note }),
  };
  return (
    <ReviewContext.Provider value={value}>{children}</ReviewContext.Provider>
  );
}

export function useReviewStore() {
  const ctx = React.useContext(ReviewContext);
  if (!ctx) throw new Error("ReviewStoreProvider missing");
  return ctx;
}
