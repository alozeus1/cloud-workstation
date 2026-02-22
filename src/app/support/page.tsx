"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { AppShell } from "@/components/layout/AppShell";
import { PageTransition } from "@/components/shared/PageTransition";
import { StatusBadge, Badge } from "@/components/ui/Badge";
import { TicketListSkeleton } from "@/components/ui/Skeleton";
import { mockTickets, mockUser } from "@/lib/mock/fixtures";
import { formatRelative } from "@/lib/utils";
import type { Ticket } from "@/lib/api/types";

const priorityColor: Record<string, string> = {
  urgent: "text-red-400",
  high: "text-orange-400",
  medium: "text-amber-400",
  low: "text-slate-400",
};

export default function SupportPage() {
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Ticket | null>(null);
  const [message, setMessage] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const t = setTimeout(() => {
      setLoading(false);
      setSelected(mockTickets[0]);
    }, 1000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selected]);

  const handleSend = () => {
    if (!message.trim()) return;
    // In real app: POST to /tickets/:id/messages
    setMessage("");
  };

  return (
    <AppShell>
      <PageTransition>
        <div className="h-[calc(100vh-64px-36px)] flex">
          {/* Ticket List */}
          <div className="w-72 shrink-0 border-r border-white/[0.07] flex flex-col">
            <div className="px-4 py-4 border-b border-white/[0.06] flex items-center justify-between">
              <h2 className="font-bold text-slate-200">Support</h2>
              <button className="p-1.5 hover:bg-slate-800 rounded-lg transition-colors text-primary">
                <span className="material-symbols-outlined text-sm">add</span>
              </button>
            </div>
            <div className="flex-1 overflow-y-auto">
              {loading ? (
                <TicketListSkeleton count={4} />
              ) : (
                <div className="divide-y divide-white/[0.05]">
                  {mockTickets.map((ticket) => (
                    <button
                      key={ticket.id}
                      onClick={() => setSelected(ticket)}
                      className={`w-full text-left p-4 transition-all hover:bg-slate-800/40 ${
                        selected?.id === ticket.id ? "bg-primary/10 border-l-2 border-l-primary" : ""
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1">
                        <p className="text-xs font-bold text-slate-200 line-clamp-1 flex-1">{ticket.subject}</p>
                        {ticket.unread && (
                          <span className="size-2 rounded-full bg-primary shrink-0 ml-2" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <StatusBadge status={ticket.status} />
                        <span className={`text-[10px] font-bold ${priorityColor[ticket.priority]}`}>
                          {ticket.priority.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-600 mt-1.5 line-clamp-1">{ticket.lastMessage}</p>
                      <p className="text-[10px] text-slate-600 mt-1">{formatRelative(ticket.updatedAt)}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Chat Panel */}
          <div className="flex-1 flex flex-col">
            {selected ? (
              <>
                {/* Chat Header */}
                <div className="px-6 py-4 border-b border-white/[0.06] bg-[#0d1621]">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-slate-100">{selected.subject}</h3>
                      <div className="flex items-center gap-3 mt-1">
                        {selected.labTitle && (
                          <span className="text-xs text-slate-500">Lab: {selected.labTitle}</span>
                        )}
                        <StatusBadge status={selected.status} />
                        <span className={`text-[10px] font-bold ${priorityColor[selected.priority]}`}>
                          {selected.priority.toUpperCase()} PRIORITY
                        </span>
                      </div>
                    </div>
                    <Badge variant="neutral" className="shrink-0">{selected.id}</Badge>
                  </div>
                </div>

                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                  <AnimatePresence>
                    {selected.messages.map((msg) => {
                      const isMe = msg.senderId === mockUser.id;
                      return (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, y: 8 }}
                          animate={{ opacity: 1, y: 0 }}
                          className={`flex gap-3 ${isMe ? "flex-row-reverse" : ""}`}
                        >
                          <div className={`size-8 rounded-full flex items-center justify-center text-sm font-bold shrink-0 ${
                            isMe ? "bg-primary/20 text-primary" : "bg-amber-500/20 text-amber-400"
                          }`}>
                            {msg.senderName.charAt(0)}
                          </div>
                          <div className={`flex-1 max-w-lg ${isMe ? "items-end" : "items-start"} flex flex-col gap-1`}>
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-slate-500">{msg.senderName}</span>
                              <span className="text-[10px] text-slate-600">{formatRelative(msg.timestamp)}</span>
                            </div>
                            <div className={`px-4 py-3 rounded-2xl text-sm leading-relaxed ${
                              isMe
                                ? "bg-primary/20 text-slate-200 rounded-tr-sm"
                                : "bg-[#161f2b] border border-white/[0.07] text-slate-300 rounded-tl-sm"
                            }`}>
                              {msg.content}
                            </div>
                          </div>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                  <div ref={messagesEndRef} />
                </div>

                {/* Composer */}
                <div className="px-6 py-4 border-t border-white/[0.06] bg-[#0d1621]">
                  <div className="flex items-end gap-3">
                    <div className="flex-1 bg-[#161f2b] border border-white/[0.07] rounded-xl p-3 focus-within:border-primary/40 transition-colors">
                      <textarea
                        value={message}
                        onChange={(e) => setMessage(e.target.value)}
                        onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); handleSend(); }}}
                        placeholder="Type your message..."
                        rows={2}
                        className="w-full bg-transparent text-sm text-slate-200 placeholder:text-slate-600 resize-none focus:outline-none"
                      />
                    </div>
                    <button
                      onClick={handleSend}
                      disabled={!message.trim()}
                      className="size-10 bg-primary hover:bg-[#0d6acc] text-white rounded-xl flex items-center justify-center transition-all disabled:opacity-40 shrink-0"
                    >
                      <span className="material-symbols-outlined text-lg">send</span>
                    </button>
                  </div>
                  <p className="text-[10px] text-slate-600 mt-2">Press Enter to send · Shift+Enter for new line</p>
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-500">
                <span className="material-symbols-outlined text-5xl mb-4">forum</span>
                <p className="font-semibold">Select a ticket to view conversation</p>
              </div>
            )}
          </div>

          {/* Right Resources Panel */}
          <div className="w-64 shrink-0 border-l border-white/[0.07] p-5 space-y-6 overflow-y-auto bg-[#0d1621]">
            <div>
              <h4 className="font-bold text-xs text-slate-500 uppercase tracking-widest mb-3">Instructor</h4>
              <div className="flex items-center gap-3 p-3 bg-[#161f2b] rounded-xl border border-white/[0.07]">
                <div className="size-9 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-400 font-bold">S</div>
                <div>
                  <p className="text-sm font-bold text-slate-200">Dr. Sarah Chen</p>
                  <div className="flex items-center gap-1.5 text-[10px] text-emerald-400 font-semibold mt-0.5">
                    <span className="size-1.5 rounded-full bg-emerald-500 animate-pulse" />
                    Online Now
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="font-bold text-xs text-slate-500 uppercase tracking-widest mb-3">Resources</h4>
              <div className="space-y-2">
                {[
                  { label: "AWS S3 Docs", icon: "storage", href: "/docs" },
                  { label: "IAM Policy Guide", icon: "security", href: "/docs" },
                  { label: "Lab Runbook", icon: "menu_book", href: "/docs" },
                ].map((r) => (
                  <a
                    key={r.label}
                    href={r.href}
                    className="flex items-center gap-2.5 p-3 bg-[#161f2b] border border-white/[0.07] rounded-lg text-xs text-slate-400 hover:text-slate-200 hover:border-primary/30 transition-all"
                  >
                    <span className="material-symbols-outlined text-primary text-base">{r.icon}</span>
                    {r.label}
                  </a>
                ))}
              </div>
            </div>
          </div>
        </div>
      </PageTransition>
    </AppShell>
  );
}
