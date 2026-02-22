"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { PageTransition } from "@/components/shared/PageTransition";
import { mockDocNav, mockDocArticle } from "@/lib/mock/fixtures";
import { cn } from "@/lib/utils";

export default function DocsPage() {
  const [activeSlug, setActiveSlug] = useState("s3-cp");
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(["s3"]));

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => {
      const next = new Set(prev);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  };

  // Render simple markdown
  const renderMarkdown = (content: string) => {
    const lines = content.split("\n");
    return lines.map((line, i) => {
      if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-bold text-slate-100 mt-8 mb-3 first:mt-0">{line.slice(3)}</h2>;
      if (line.startsWith("### ")) return <h3 key={i} className="text-base font-bold text-slate-200 mt-5 mb-2">{line.slice(4)}</h3>;
      if (line.startsWith("```")) return null; // handled by code block logic below
      if (line.startsWith("| ")) return null; // handled by table logic
      if (line.startsWith("- ")) return <li key={i} className="text-slate-400 text-sm ml-4 list-disc leading-relaxed">{line.slice(2).replace(/\*\*(.*?)\*\*/g, "$1")}</li>;
      if (line.trim() === "") return <br key={i} />;
      return <p key={i} className="text-slate-400 text-sm leading-relaxed">{line.replace(/\*\*(.*?)\*\*/g, (_, m) => m)}</p>;
    });
  };

  return (
    <AppShell>
      <PageTransition>
        <div className="flex h-[calc(100vh-64px-36px)]">
          {/* Doc Nav */}
          <div className="w-60 shrink-0 border-r border-white/[0.07] overflow-y-auto py-4 px-3 space-y-0.5 bg-[#0d1621]">
            <div className="px-3 mb-4">
              <div className="relative">
                <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-600 text-[16px]">search</span>
                <input
                  placeholder="Search docs..."
                  className="w-full pl-8 pr-3 py-2 bg-[#161f2b] border border-white/[0.07] rounded-lg text-xs text-slate-300 placeholder:text-slate-600 focus:outline-none"
                />
              </div>
            </div>

            {mockDocNav.map((section) => (
              <div key={section.id}>
                <button
                  onClick={() => toggleSection(section.id)}
                  className="w-full flex items-center justify-between px-3 py-2 text-xs font-bold text-slate-500 uppercase tracking-widest hover:text-slate-300 transition-colors"
                >
                  {section.title}
                  <span className={`material-symbols-outlined text-base transition-transform ${expandedSections.has(section.id) ? "rotate-90" : ""}`}>
                    chevron_right
                  </span>
                </button>
                {expandedSections.has(section.id) && section.children && (
                  <div className="ml-2 space-y-0.5">
                    {section.children.map((child) => (
                      <button
                        key={child.id}
                        onClick={() => setActiveSlug(child.slug)}
                        className={cn(
                          "w-full text-left px-3 py-2 rounded-lg text-xs transition-all",
                          activeSlug === child.slug
                            ? "bg-primary/15 text-primary font-semibold"
                            : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/40"
                        )}
                      >
                        {child.title}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Article */}
          <div className="flex-1 overflow-y-auto">
            <div className="max-w-3xl mx-auto px-10 py-8">
              <div className="mb-6 pb-6 border-b border-white/[0.06]">
                <div className="flex items-center gap-3 mb-3">
                  {mockDocArticle.tags.map((tag) => (
                    <span key={tag} className="px-2 py-0.5 bg-primary/10 text-primary text-[10px] font-bold rounded">
                      {tag}
                    </span>
                  ))}
                </div>
                <h1 className="text-2xl font-bold text-slate-100 mb-2">{mockDocArticle.title}</h1>
                <p className="text-xs text-slate-500">
                  Last updated · {mockDocArticle.readTimeMinutes} min read
                </p>
              </div>

              <div className="space-y-2 prose-doc">
                {/* Render prose */}
                <h2 className="text-lg font-bold text-slate-100 mt-0 mb-3">Overview</h2>
                <p className="text-slate-400 text-sm leading-relaxed">
                  The <code className="px-1.5 py-0.5 bg-slate-800 rounded text-primary font-mono text-xs">aws s3 cp</code> command copies a local file or S3 object to another location locally or in S3.
                </p>

                <h2 className="text-lg font-bold text-slate-100 mt-6 mb-3">Syntax</h2>
                <div className="bg-[#0b0f14] border border-white/[0.07] rounded-xl overflow-hidden">
                  <div className="flex items-center justify-between px-4 py-2 bg-slate-900/60 border-b border-white/[0.05]">
                    <div className="flex items-center gap-1.5">
                      <div className="size-2 rounded-full bg-red-500/50" />
                      <div className="size-2 rounded-full bg-yellow-500/50" />
                      <div className="size-2 rounded-full bg-green-500/50" />
                    </div>
                    <span className="text-[10px] text-slate-500 font-mono">bash</span>
                    <button className="text-[10px] text-slate-500 hover:text-primary font-semibold flex items-center gap-1">
                      <span className="material-symbols-outlined text-[14px]">content_copy</span> Copy
                    </button>
                  </div>
                  <pre className="p-4 terminal text-emerald-400 overflow-x-auto">
                    aws s3 cp &lt;source&gt; &lt;destination&gt; [options]
                  </pre>
                </div>

                <h2 className="text-lg font-bold text-slate-100 mt-6 mb-3">Examples</h2>
                {[
                  { title: "Upload a file to S3", code: "aws s3 cp ./myfile.txt s3://my-bucket/path/myfile.txt" },
                  { title: "Download a file from S3", code: "aws s3 cp s3://my-bucket/path/myfile.txt ./myfile.txt" },
                  { title: "Copy between S3 buckets", code: "aws s3 cp s3://source-bucket/key s3://dest-bucket/key" },
                ].map((ex) => (
                  <div key={ex.title}>
                    <h3 className="text-sm font-bold text-slate-300 mt-4 mb-2">{ex.title}</h3>
                    <div className="bg-[#0b0f14] border border-white/[0.07] rounded-xl overflow-hidden">
                      <pre className="p-4 terminal text-blue-400 overflow-x-auto">{ex.code}</pre>
                    </div>
                  </div>
                ))}

                <h2 className="text-lg font-bold text-slate-100 mt-6 mb-3">Common Options</h2>
                <div className="border border-white/[0.07] rounded-xl overflow-hidden">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-white/[0.06] bg-slate-800/30">
                        <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase">Option</th>
                        <th className="px-4 py-3 text-left text-[10px] font-bold text-slate-500 uppercase">Description</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-white/[0.04]">
                      {[
                        ["--recursive", "Copy all objects under the specified prefix"],
                        ["--region", "Override the default region"],
                        ["--sse", "Server-side encryption method"],
                        ["--acl", "Access control list setting"],
                      ].map(([opt, desc]) => (
                        <tr key={opt}>
                          <td className="px-4 py-3 font-mono text-xs text-primary">{opt}</td>
                          <td className="px-4 py-3 text-xs text-slate-400">{desc}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>

          {/* TOC */}
          <div className="w-48 shrink-0 border-l border-white/[0.07] py-8 px-5 overflow-y-auto hidden xl:block">
            <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-4">On This Page</p>
            <nav className="space-y-2">
              {["Overview", "Syntax", "Examples", "Common Options"].map((section) => (
                <a
                  key={section}
                  href={`#${section.toLowerCase().replace(" ", "-")}`}
                  className="block text-xs text-slate-500 hover:text-slate-300 transition-colors py-0.5"
                >
                  {section}
                </a>
              ))}
            </nav>
          </div>
        </div>
      </PageTransition>
    </AppShell>
  );
}
