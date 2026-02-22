"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { AppShell } from "@/components/layout/AppShell";
import { PageTransition } from "@/components/shared/PageTransition";
import { Badge, StatusBadge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { mockLabs, mockLabProgress } from "@/lib/mock/fixtures";
import { difficultyColor, iconColorClass } from "@/lib/utils";
import type { StepStatus } from "@/lib/api/types";

const stepStatusIcon: Record<StepStatus, string> = {
  passed:      "check_circle",
  failed:      "cancel",
  in_progress: "pending",
  pending:     "radio_button_unchecked",
};

const stepStatusColor: Record<StepStatus, string> = {
  passed:      "text-emerald-400",
  failed:      "text-red-400",
  in_progress: "text-primary",
  pending:     "text-slate-600",
};

function ValidatorResultRow({ label, passed, hint }: { label: string; passed: boolean; hint?: string | null }) {
  return (
    <div className="flex items-start gap-3 py-3 border-b border-white/[0.05] last:border-0">
      <span className={`material-symbols-outlined text-xl mt-0.5 ${passed ? "text-emerald-400" : "text-red-400"}`}>
        {passed ? "check_circle" : "cancel"}
      </span>
      <div className="flex-1">
        <p className="text-sm font-semibold text-slate-200">{label}</p>
        {!passed && hint && (
          <p className="text-xs text-amber-400 mt-1 leading-relaxed">{hint}</p>
        )}
      </div>
    </div>
  );
}

export default function LabDetailPage() {
  const { labId } = useParams<{ labId: string }>();
  const router = useRouter();
  const [activeStep, setActiveStep] = useState(0);
  const [validating, setValidating] = useState(false);
  const [showResults, setShowResults] = useState(false);

  const lab = mockLabs.find((l) => l.id === labId);
  const progress = mockLabProgress.find((p) => p.labId === labId);

  if (!lab) {
    return (
      <AppShell>
        <div className="flex flex-col items-center justify-center h-96 gap-4">
          <span className="material-symbols-outlined text-5xl text-slate-600">science_off</span>
          <p className="text-slate-400 font-semibold">Lab not found.</p>
          <Button variant="secondary" onClick={() => router.push("/labs")}>Back to Labs</Button>
        </div>
      </AppShell>
    );
  }

  const step = lab.steps[activeStep];
  const stepProgress = progress?.steps.find((s) => s.stepId === step?.id);
  const status = stepProgress?.status ?? "pending";

  const handleValidate = () => {
    setValidating(true);
    setTimeout(() => {
      setValidating(false);
      setShowResults(true);
    }, 1800);
  };

  const mockValidatorResults = [
    { label: "Lifecycle rule exists on bucket", passed: true, hint: null },
    { label: "STANDARD_IA transition at 30 days", passed: status === "passed", hint: status !== "passed" ? "Your lifecycle rule should transition objects to STANDARD_IA after 30 days. Check the 'Transition' section of your rule." : null },
  ];

  return (
    <AppShell>
      <PageTransition>
        {/* Breadcrumb */}
        <div className="px-6 py-3 border-b border-white/[0.06] flex items-center gap-2 text-sm text-slate-500">
          <Link href="/labs" className="hover:text-primary transition-colors">Labs</Link>
          <span className="material-symbols-outlined text-sm">chevron_right</span>
          <span className="text-slate-300 font-medium">{lab.title}</span>
        </div>

        <div className="flex h-[calc(100vh-64px-36px-37px)] overflow-hidden">
          {/* Left: Instructions Panel */}
          <div className="flex-1 overflow-y-auto p-8 border-r border-white/[0.06]">
            {/* Lab Header */}
            <div className="mb-8">
              <div className="flex items-center gap-4 mb-4">
                <div className={`size-14 rounded-xl flex items-center justify-center ${iconColorClass(lab.iconColor)}`}>
                  <span className="material-symbols-outlined text-3xl">{lab.icon}</span>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${difficultyColor(lab.difficulty)}`}>
                      {lab.difficulty}
                    </span>
                    <span className="text-xs text-slate-500">{lab.estimatedMinutes} min · {lab.steps.length} steps</span>
                  </div>
                  <h1 className="text-2xl font-bold text-slate-100">{lab.title}</h1>
                </div>
              </div>
              <p className="text-slate-400 text-sm leading-relaxed">{lab.description}</p>
            </div>

            {/* Step Progress */}
            <div className="flex items-center gap-2 mb-8 overflow-x-auto pb-2">
              {lab.steps.map((s, i) => {
                const sp = progress?.steps.find((p) => p.stepId === s.id);
                const st = sp?.status ?? "pending";
                return (
                  <button
                    key={s.id}
                    onClick={() => { setActiveStep(i); setShowResults(false); }}
                    className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold whitespace-nowrap transition-all ${
                      i === activeStep
                        ? "bg-primary/15 text-primary border border-primary/30"
                        : "bg-[#161f2b] text-slate-400 hover:text-slate-200 border border-white/[0.06]"
                    }`}
                  >
                    <span className={`material-symbols-outlined text-lg ${stepStatusColor[st]}`}>
                      {stepStatusIcon[st]}
                    </span>
                    Step {i + 1}
                  </button>
                );
              })}
            </div>

            {/* Current Step */}
            {step && (
              <motion.div
                key={activeStep}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-slate-100">
                    {activeStep + 1}. {step.title}
                  </h2>
                  <StatusBadge status={status} />
                </div>

                <div className="prose prose-invert prose-sm max-w-none">
                  <p className="text-slate-400 leading-relaxed">{step.description}</p>
                </div>

                {/* Instruction box */}
                <div className="bg-[#0d1621] border border-white/[0.07] rounded-xl p-6 space-y-4">
                  <h3 className="font-bold text-sm text-slate-300 flex items-center gap-2">
                    <span className="material-symbols-outlined text-primary text-lg">format_list_numbered</span>
                    Instructions
                  </h3>
                  <ol className="space-y-3 text-sm text-slate-400 list-decimal list-inside">
                    <li>Navigate to the AWS S3 console in your sandbox account.</li>
                    <li>Select the bucket named <code className="px-1.5 py-0.5 bg-slate-800 rounded text-primary font-mono text-xs">cew-lab001-{"{env-id}"}</code>.</li>
                    <li>Click <strong className="text-slate-200">Management</strong> tab, then <strong className="text-slate-200">Create lifecycle rule</strong>.</li>
                    <li>Add a transition action: <strong className="text-slate-200">STANDARD_IA after 30 days</strong>.</li>
                    <li>Set rule status to <strong className="text-slate-200">Enabled</strong> and save.</li>
                  </ol>
                </div>

                {/* Code block */}
                <div className="bg-[#0b0f14] border border-white/[0.07] rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 bg-slate-900/80 border-b border-white/[0.06]">
                    <div className="flex items-center gap-1.5">
                      <div className="size-2 rounded-full bg-red-500/50" />
                      <div className="size-2 rounded-full bg-yellow-500/50" />
                      <div className="size-2 rounded-full bg-green-500/50" />
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">aws-cli · bash</span>
                    <button
                      className="text-[10px] text-slate-500 hover:text-primary font-semibold transition-colors flex items-center gap-1"
                      onClick={() => navigator.clipboard?.writeText("aws s3api put-bucket-lifecycle-configuration ...")}
                    >
                      <span className="material-symbols-outlined text-[14px]">content_copy</span>
                      Copy
                    </button>
                  </div>
                  <pre className="p-4 terminal text-emerald-400 overflow-x-auto">
{`aws s3api put-bucket-lifecycle-configuration \\
  --bucket cew-lab001-env-abc456 \\
  --lifecycle-configuration '{
    "Rules": [{
      "ID": "lifecycle-rule-1",
      "Status": "Enabled",
      "Filter": { "Prefix": "" },
      "Transitions": [{
        "Days": 30,
        "StorageClass": "STANDARD_IA"
      }]
    }]
  }'`}
                  </pre>
                </div>

                {/* Validator Results */}
                <AnimatePresence>
                  {showResults && (
                    <motion.div
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="bg-[#161f2b] border border-white/[0.07] rounded-xl overflow-hidden"
                    >
                      <div className="px-5 py-3 border-b border-white/[0.06] flex items-center justify-between">
                        <span className="font-bold text-sm">Validation Results</span>
                        <Badge variant={mockValidatorResults.every((r) => r.passed) ? "success" : "danger"}>
                          {mockValidatorResults.every((r) => r.passed) ? "Passed" : "Failed"}
                        </Badge>
                      </div>
                      <div className="px-5">
                        {mockValidatorResults.map((r, i) => (
                          <ValidatorResultRow key={i} {...r} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                {/* Actions */}
                <div className="flex flex-wrap gap-3 pt-2">
                  <Button
                    onClick={handleValidate}
                    loading={validating}
                    icon="verified"
                  >
                    {validating ? "Running Validators..." : "Check My Work"}
                  </Button>
                  {activeStep < lab.steps.length - 1 && !validating && (
                    <Button
                      variant="secondary"
                      icon="arrow_forward"
                      onClick={() => { setActiveStep((s) => s + 1); setShowResults(false); }}
                    >
                      Next Step
                    </Button>
                  )}
                  <Link href="/sandbox">
                    <Button variant="ghost" icon="terminal">Open Console</Button>
                  </Link>
                </div>
              </motion.div>
            )}
          </div>

          {/* Right: Sidebar Panel */}
          <div className="w-80 shrink-0 overflow-y-auto p-6 space-y-6 bg-[#0d1621]">
            {/* Lab Info */}
            <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-5 space-y-4">
              <h3 className="font-bold text-sm text-slate-300">Lab Details</h3>
              <div className="space-y-3 text-xs">
                {[
                  { label: "Budget Cap", value: `$${lab.budgetCapUsd.toFixed(2)} USD`, icon: "payments" },
                  { label: "Session TTL", value: `${lab.sessionTtlMinutes} minutes`, icon: "timer" },
                  { label: "Region", value: lab.allowedRegions[0], icon: "public" },
                  { label: "Category", value: lab.category, icon: "category" },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <span className="text-slate-500 flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px]">{item.icon}</span>
                      {item.label}
                    </span>
                    <span className="font-semibold text-slate-300">{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Step Overview */}
            <div className="bg-[#161f2b] border border-white/[0.07] rounded-xl p-5">
              <h3 className="font-bold text-sm text-slate-300 mb-4">Step Overview</h3>
              <div className="space-y-3">
                {lab.steps.map((s, i) => {
                  const sp = progress?.steps.find((p) => p.stepId === s.id);
                  const st = sp?.status ?? "pending";
                  return (
                    <button
                      key={s.id}
                      onClick={() => { setActiveStep(i); setShowResults(false); }}
                      className={`w-full flex items-center gap-3 text-left text-xs transition-colors ${
                        i === activeStep ? "text-primary" : "text-slate-400 hover:text-slate-200"
                      }`}
                    >
                      <span className={`material-symbols-outlined text-lg shrink-0 ${stepStatusColor[st]}`}>
                        {stepStatusIcon[st]}
                      </span>
                      <span className="line-clamp-2">{s.title}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tags */}
            <div>
              <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-3">Tags</p>
              <div className="flex flex-wrap gap-2">
                {lab.tags.map((tag) => (
                  <span key={tag} className="px-2.5 py-1 bg-slate-800 rounded-lg text-xs text-slate-400 font-medium">
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Help */}
            <div className="p-4 rounded-xl border border-dashed border-slate-700">
              <h4 className="text-sm font-bold text-slate-200 mb-2">Need Help?</h4>
              <p className="text-xs text-slate-500 leading-relaxed mb-3">
                Stuck? Ask your instructor or search the documentation library.
              </p>
              <Link href="/support" className="text-xs font-bold text-primary flex items-center gap-1 hover:underline">
                Open Support
                <span className="material-symbols-outlined text-xs">open_in_new</span>
              </Link>
            </div>
          </div>
        </div>
      </PageTransition>
    </AppShell>
  );
}
