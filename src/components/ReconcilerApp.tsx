"use client";

import React, { useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  RotateCcw,
  ShieldAlert,
  Sparkles,
  Terminal,
} from "lucide-react";
import {
  NEUROLOGY_CASES,
  PROTOTYPE_NOTE,
  type NeurologyCase,
  type ResolutionChoice,
} from "@/data/cases";

type ResolutionMap = Record<string, Record<string, ResolutionChoice>>;
type OutputTab = "summary" | "json" | "eval";

function countCaseStatus(
  item: NeurologyCase,
  resolutions: Record<string, ResolutionChoice> | undefined
) {
  let unresolvedBlockers = 0;
  let unresolvedWarnings = 0;
  let resolvedCount = 0;

  for (const conflict of item.conflicts) {
    if (resolutions?.[conflict.id]) {
      resolvedCount += 1;
    } else if (conflict.severity === "blocker") {
      unresolvedBlockers += 1;
    } else {
      unresolvedWarnings += 1;
    }
  }

  return {
    total: item.conflicts.length,
    resolvedCount,
    unresolvedBlockers,
    unresolvedWarnings,
    readyToSubmit: unresolvedBlockers === 0,
  };
}

export default function ReconcilerApp() {
  const [selectedCaseId, setSelectedCaseId] = useState<string>(
    NEUROLOGY_CASES[0].id
  );
  const [resolutions, setResolutions] = useState<ResolutionMap>({});
  const [activeTab, setActiveTab] = useState<OutputTab>("summary");
  const [copiedJson, setCopiedJson] = useState(false);

  const currentCase = useMemo(
    () =>
      NEUROLOGY_CASES.find((c) => c.id === selectedCaseId) ??
      NEUROLOGY_CASES[0],
    [selectedCaseId]
  );

  const currentResolutions = resolutions[currentCase.id] ?? {};
  const status = useMemo(
    () => countCaseStatus(currentCase, currentResolutions),
    [currentCase, currentResolutions]
  );

  const handleChoose = (conflictId: string, choice: ResolutionChoice) => {
    setResolutions((prev) => ({
      ...prev,
      [currentCase.id]: {
        ...(prev[currentCase.id] ?? {}),
        [conflictId]: choice,
      },
    }));
  };

  const handleAutoResolve = () => {
    const next: Record<string, ResolutionChoice> = {};
    for (const conflict of currentCase.conflicts) {
      next[conflict.id] = conflict.recommended;
    }
    setResolutions((prev) => ({
      ...prev,
      [currentCase.id]: next,
    }));
  };

  const handleResetCase = () => {
    setResolutions((prev) => {
      const copy = { ...prev };
      delete copy[currentCase.id];
      return copy;
    });
  };

  const reconciledPacket = useMemo(() => {
    const fields: Record<
      string,
      { value: string; source: string; reconciled: boolean }
    > = {};

    for (const conflict of currentCase.conflicts) {
      const choice = currentResolutions[conflict.id];
      if (choice === "a") {
        fields[conflict.field] = {
          value: conflict.sourceA.value,
          source: conflict.sourceA.label,
          reconciled: true,
        };
      } else if (choice === "b") {
        fields[conflict.field] = {
          value: conflict.sourceB.value,
          source: conflict.sourceB.label,
          reconciled: true,
        };
      } else {
        fields[conflict.field] = {
          value: `UNRESOLVED (${conflict.severity.toUpperCase()})`,
          source: "Pending review",
          reconciled: false,
        };
      }
    }

    return {
      caseId: currentCase.id,
      workflow: currentCase.taskCategory,
      submissionReady: status.readyToSubmit,
      unresolvedBlockers: status.unresolvedBlockers,
      unresolvedWarnings: status.unresolvedWarnings,
      authCredential: "kh_live_••••(sample_token_masked)",
      patientContext: currentCase.baseSummary,
      reconciledFields: fields,
    };
  }, [currentCase, currentResolutions, status]);

  const jsonString = useMemo(
    () => JSON.stringify(reconciledPacket, null, 2),
    [reconciledPacket]
  );

  const handleCopyJson = async () => {
    try {
      await navigator.clipboard.writeText(jsonString);
      setCopiedJson(true);
      setTimeout(() => setCopiedJson(false), 1800);
    } catch {
      setCopiedJson(false);
    }
  };

  const progressPct =
    status.total === 0
      ? 100
      : Math.round((status.resolvedCount / status.total) * 100);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {/* Top Concept Disclaimer Banner */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full border border-indigo-200 bg-indigo-50 px-3 py-1 text-xs font-medium text-indigo-700">
                <Sparkles className="h-3.5 w-3.5" />
                Unofficial concept by Khushboo Malik for Kairos Health ·
                Synthetic Sample Data Only
              </div>
              <h1 className="mt-2 text-xl font-semibold tracking-tight text-slate-900 sm:text-2xl">
                Pre-Submission Evidence Conflict Checker
              </h1>
              <p className="mt-0.5 text-sm text-slate-600">
                Catches and reconciles chart, insurance card, visit note, and
                payer discrepancies before prior auth or claim submission.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleAutoResolve}
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3.5 py-2 text-xs font-medium text-white shadow-sm transition hover:bg-slate-800"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Auto-Resolve with Agent Recommendation
              </button>
              <button
                type="button"
                onClick={handleResetCase}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset Case
              </button>
            </div>
          </div>

          {/* Prototype Note */}
          <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
            <span className="font-semibold text-slate-900">
              Prototype Note:{" "}
            </span>
            {PROTOTYPE_NOTE}
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8">
        {/* Case Switcher */}
        <section aria-label="Synthetic Outpatient Neurology Cases">
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            {NEUROLOGY_CASES.map((c) => {
              const caseStatus = countCaseStatus(c, resolutions[c.id]);
              const isSelected = c.id === currentCase.id;
              return (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedCaseId(c.id)}
                  className={`flex flex-col justify-between rounded-xl border p-4 text-left transition ${
                    isSelected
                      ? "border-slate-900 bg-white shadow-sm ring-1 ring-slate-900"
                      : "border-slate-200 bg-white hover:border-slate-300"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-500">
                        {c.id}
                      </span>
                      {caseStatus.readyToSubmit ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                          <CheckCircle2 className="h-3 w-3" />
                          Ready
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2 py-0.5 text-[11px] font-medium text-rose-700">
                          <ShieldAlert className="h-3 w-3" />
                          {caseStatus.unresolvedBlockers} blocker
                          {caseStatus.unresolvedBlockers > 1 ? "s" : ""}
                        </span>
                      )}
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-slate-900">
                      {c.procedureOrDrug}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-600">
                      {c.patientName} · {c.taskCategory}
                    </p>
                  </div>
                  <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-2.5 text-[11px] text-slate-500">
                    <span>{c.payerName}</span>
                    <span>
                      {caseStatus.resolvedCount}/{caseStatus.total} resolved
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Main Workspace Grid */}
        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Column: Evidence Conflicts */}
          <section className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between rounded-xl border border-slate-200 bg-white px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold text-slate-900">
                  Detected Evidence Conflicts ({currentCase.conflicts.length})
                </h2>
                <p className="text-xs text-slate-500">
                  Select the authoritative source for each mismatch before the
                  agent submits to {currentCase.payerName}.
                </p>
              </div>
              <span className="rounded-md bg-slate-100 px-2.5 py-1 font-mono text-xs text-slate-700">
                {currentCase.cptOrNdc}
              </span>
            </div>

            {currentCase.conflicts.map((conflict) => {
              const chosen = currentResolutions[conflict.id];
              const isBlocker = conflict.severity === "blocker";

              return (
                <article
                  key={conflict.id}
                  className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      {chosen ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Reconciled
                        </span>
                      ) : isBlocker ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-medium text-rose-700">
                          <ShieldAlert className="h-3.5 w-3.5" />
                          Blocker
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
                          <AlertTriangle className="h-3.5 w-3.5" />
                          Warning
                        </span>
                      )}
                      <h3 className="text-sm font-semibold text-slate-900">
                        {conflict.field}
                      </h3>
                    </div>
                    <span className="text-xs text-slate-500">
                      Agent recommends:{" "}
                      <strong className="text-slate-800">
                        Source {conflict.recommended.toUpperCase()}
                      </strong>
                    </span>
                  </div>

                  <p className="mt-2 text-xs leading-relaxed text-slate-600">
                    {conflict.rationale}
                  </p>

                  {/* Side-by-side Sources */}
                  <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {/* Source A */}
                    <div
                      className={`flex flex-col justify-between rounded-lg border p-3 ${
                        chosen === "a"
                          ? "border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500"
                          : "border-slate-200 bg-slate-50/60"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-800">
                            Source A: {conflict.sourceA.label}
                          </span>
                          {conflict.recommended === "a" && (
                            <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700">
                              Recommended
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {conflict.sourceA.document} ·{" "}
                          {conflict.sourceA.timestamp}
                        </p>
                        <p className="mt-2 text-xs font-medium text-slate-900">
                          {conflict.sourceA.value}
                        </p>
                        <p className="mt-1.5 rounded border border-slate-200 bg-white p-2 font-mono text-[11px] leading-snug text-slate-700">
                          {conflict.sourceA.snippet}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleChoose(conflict.id, "a")}
                        className={`mt-3 w-full rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          chosen === "a"
                            ? "bg-emerald-600 text-white"
                            : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {chosen === "a" ? "Selected Source A" : "Use Source A"}
                      </button>
                    </div>

                    {/* Source B */}
                    <div
                      className={`flex flex-col justify-between rounded-lg border p-3 ${
                        chosen === "b"
                          ? "border-emerald-500 bg-emerald-50/40 ring-1 ring-emerald-500"
                          : "border-slate-200 bg-slate-50/60"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-800">
                            Source B: {conflict.sourceB.label}
                          </span>
                          {conflict.recommended === "b" && (
                            <span className="rounded bg-indigo-100 px-1.5 py-0.5 text-[10px] font-medium text-indigo-700">
                              Recommended
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] text-slate-500">
                          {conflict.sourceB.document} ·{" "}
                          {conflict.sourceB.timestamp}
                        </p>
                        <p className="mt-2 text-xs font-medium text-slate-900">
                          {conflict.sourceB.value}
                        </p>
                        <p className="mt-1.5 rounded border border-slate-200 bg-white p-2 font-mono text-[11px] leading-snug text-slate-700">
                          {conflict.sourceB.snippet}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleChoose(conflict.id, "b")}
                        className={`mt-3 w-full rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                          chosen === "b"
                            ? "bg-emerald-600 text-white"
                            : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                        }`}
                      >
                        {chosen === "b" ? "Selected Source B" : "Use Source B"}
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>

          {/* Right Column: Submission Readiness & Tabbed Output */}
          <aside className="space-y-4 lg:col-span-5">
            {/* Submission Readiness Panel */}
            <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-slate-900">
                  Submission Readiness
                </h2>
                {status.readyToSubmit ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Ready to Submit
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-rose-100 px-3 py-1 text-xs font-semibold text-rose-800">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Blocked ({status.unresolvedBlockers} blocker
                    {status.unresolvedBlockers > 1 ? "s" : ""})
                  </span>
                )}
              </div>

              <div className="mt-3">
                <div className="flex items-center justify-between text-xs text-slate-600">
                  <span>
                    {status.resolvedCount} of {status.total} conflicts
                    reconciled
                  </span>
                  <span className="font-medium text-slate-900">
                    {progressPct}%
                  </span>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className={`h-full transition-all duration-300 ${
                      status.readyToSubmit ? "bg-emerald-500" : "bg-indigo-600"
                    }`}
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
              </div>

              {status.unresolvedWarnings > 0 && status.readyToSubmit && (
                <p className="mt-2.5 text-xs text-amber-700">
                  All blockers resolved. {status.unresolvedWarnings} non-blocking
                  warning remains optional to reconcile.
                </p>
              )}
            </div>

            {/* Output Tabs */}
            <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
              <div className="flex border-b border-slate-200 bg-slate-50">
                <button
                  type="button"
                  onClick={() => setActiveTab("summary")}
                  className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium transition ${
                    activeTab === "summary"
                      ? "border-b-2 border-slate-900 bg-white text-slate-900"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <ClipboardCheck className="h-3.5 w-3.5" />
                  Reconciled Summary
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("json")}
                  className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium transition ${
                    activeTab === "json"
                      ? "border-b-2 border-slate-900 bg-white text-slate-900"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Terminal className="h-3.5 w-3.5" />
                  Structured Packet JSON
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("eval")}
                  className={`flex flex-1 items-center justify-center gap-1.5 px-3 py-2.5 text-xs font-medium transition ${
                    activeTab === "eval"
                      ? "border-b-2 border-slate-900 bg-white text-slate-900"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <FileText className="h-3.5 w-3.5" />
                  Eval Check Trace
                </button>
              </div>

              <div className="p-4">
                {activeTab === "summary" && (
                  <div className="space-y-3">
                    <div className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs">
                      <div className="grid grid-cols-2 gap-y-1.5">
                        <span className="text-slate-500">Patient</span>
                        <span className="font-medium text-slate-900">
                          {currentCase.patientName} ({currentCase.dob})
                        </span>
                        <span className="text-slate-500">Member ID</span>
                        <span className="font-mono text-slate-900">
                          {currentCase.memberId}
                        </span>
                        <span className="text-slate-500">Payer</span>
                        <span className="font-medium text-slate-900">
                          {currentCase.payerName}
                        </span>
                        <span className="text-slate-500">Channel</span>
                        <span className="font-medium text-slate-900">
                          {currentCase.channel}
                        </span>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        Reconciled Fields
                      </h3>
                      {currentCase.conflicts.map((conflict) => {
                        const choice = currentResolutions[conflict.id];
                        const chosenSource =
                          choice === "a"
                            ? conflict.sourceA
                            : choice === "b"
                              ? conflict.sourceB
                              : null;

                        return (
                          <div
                            key={conflict.id}
                            className="rounded-lg border border-slate-200 p-2.5 text-xs"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium text-slate-800">
                                {conflict.field}
                              </span>
                              {chosenSource ? (
                                <span className="text-[11px] font-medium text-emerald-700">
                                  {chosenSource.label}
                                </span>
                              ) : (
                                <span className="text-[11px] font-medium text-rose-600">
                                  Needs decision
                                </span>
                              )}
                            </div>
                            <p className="mt-1 text-slate-600">
                              {chosenSource
                                ? chosenSource.value
                                : "Awaiting source reconciliation"}
                            </p>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {activeTab === "json" && (
                  <div>
                    <div className="mb-2 flex items-center justify-between">
                      <span className="text-xs text-slate-500">
                        Portal / Clearinghouse Payload (Synthetic)
                      </span>
                      <button
                        type="button"
                        onClick={handleCopyJson}
                        className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        <Copy className="h-3 w-3" />
                        {copiedJson ? "Copied" : "Copy JSON"}
                      </button>
                    </div>
                    <pre className="max-h-96 overflow-auto rounded-lg bg-slate-900 p-3 font-mono text-[11px] leading-relaxed text-slate-100">
                      {jsonString}
                    </pre>
                  </div>
                )}

                {activeTab === "eval" && (
                  <div className="space-y-3">
                    <p className="text-xs text-slate-600">
                      Each conflict guard maps to failure modes highlighted in
                      outpatient neurology agent evaluations:
                    </p>
                    {currentCase.conflicts.map((conflict) => {
                      const chosen = currentResolutions[conflict.id];
                      const matchesRec = chosen === conflict.recommended;
                      return (
                        <div
                          key={conflict.id}
                          className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold text-slate-900">
                              {conflict.field}
                            </span>
                            <span
                              className={`rounded px-2 py-0.5 text-[10px] font-medium ${
                                !chosen
                                  ? "bg-slate-200 text-slate-700"
                                  : matchesRec
                                    ? "bg-emerald-100 text-emerald-800"
                                    : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {!chosen
                                ? "Pending"
                                : matchesRec
                                  ? "Aligned with Policy Check"
                                  : "Manual Override"}
                            </span>
                          </div>
                          <p className="mt-1.5 text-slate-600">
                            {conflict.evalCheck}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </aside>
        </div>
      </main>

      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-2 px-4 py-4 text-xs text-slate-500 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <span>
            Unofficial concept prototype by Khushboo Malik for Kairos Health ·
            Zero real PHI; synthetic outpatient neurology data only.
          </span>
          <div className="flex items-center gap-4">
            <a
              href="https://github.com/Khushboo-Malik"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-slate-700 hover:text-slate-900 hover:underline"
            >
              GitHub
            </a>
            <a
              href="https://www.linkedin.com/in/khushboo-malik01/"
              target="_blank"
              rel="noreferrer"
              className="font-medium text-slate-700 hover:text-slate-900 hover:underline"
            >
              LinkedIn
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
