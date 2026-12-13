"use client";

import { useRef, useState } from "react";
import type { PeriodSnapshot } from "../../types/finance";
import TierGate from "../shared/TierGate";

type Message = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type Props = {
  currentSnapshot: PeriodSnapshot;
  selectedPeriodLabel: string;
  formatCurrency: (v: number) => string;
  currency: string;
  canAccess: boolean;
  onUpgrade: () => void;
};

const SUGGESTIONS = [
  "Where is my biggest profit leak?",
  "How do I reach a 20% margin?",
  "What happens if I cut costs by 15%?",
  "Am I on track for a good year?",
];

export default function AIAdvisorPanel({
  currentSnapshot,
  selectedPeriodLabel,
  formatCurrency,
  currency,
  canAccess,
  onUpgrade,
}: Props) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const bottomRef = useRef<HTMLDivElement>(null);

  const send = async (text: string) => {
    if (!text.trim() || isLoading) return;
    setError("");

    const userMsg: Message = { id: Date.now().toString(), role: "user", content: text.trim() };
    const history = [...messages, userMsg];
    setMessages(history);
    setInput("");
    setIsLoading(true);

    // Scroll to bottom
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 50);

    try {
      const res = await fetch("/api/ai-advisor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: history.map((m) => ({ role: m.role, content: m.content })),
          context: {
            revenue: currentSnapshot.revenue,
            totalCosts: currentSnapshot.totalCosts,
            profit: currentSnapshot.profit,
            profitMargin: currentSnapshot.profitMargin,
            period: selectedPeriodLabel,
            currency,
          },
        }),
      });

      const data = await res.json() as { reply?: string; error?: string };
      if (data.error) throw new Error(data.error);

      const assistantMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.reply ?? "No response.",
      };
      setMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to reach AI Advisor.");
    } finally {
      setIsLoading(false);
      setTimeout(() => bottomRef.current?.scrollIntoView({ behavior: "smooth" }), 100);
    }
  };

  return (
    <div className="panel">
      <div className="section-head">
        <div>
          <h3 className="section-title">AI Advisor</h3>
          <p className="section-text">
            Ask anything about {selectedPeriodLabel} — get specific, number-backed answers.
          </p>
        </div>
        <span
          className="status-badge badge-period"
          style={{ alignSelf: "center" }}
        >
          ✦ AI-Powered
        </span>
      </div>

      <TierGate feature="ai_advisor" canAccess={canAccess} requiredTier="pro" onUpgrade={onUpgrade}>
        {/* Context summary strip */}
        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            padding: "12px 16px",
            background: "var(--bg-surface)",
            borderRadius: "14px",
            marginBottom: "16px",
            fontSize: "13px",
          }}
        >
          {[
            { label: "Revenue", value: formatCurrency(currentSnapshot.revenue) },
            { label: "Costs", value: formatCurrency(currentSnapshot.totalCosts) },
            { label: "Profit", value: formatCurrency(currentSnapshot.profit), color: currentSnapshot.profit >= 0 ? "var(--success)" : "var(--danger)" },
            { label: "Margin", value: currentSnapshot.profitMargin !== null ? `${currentSnapshot.profitMargin.toFixed(1)}%` : "—" },
          ].map(({ label, value, color }) => (
            <div key={label} style={{ display: "flex", gap: "6px", alignItems: "baseline" }}>
              <span style={{ color: "var(--text-muted)", fontWeight: 700 }}>{label}:</span>
              <span style={{ fontWeight: 900, color: color ?? "var(--text-primary)" }}>{value}</span>
            </div>
          ))}
        </div>

        {/* Suggestion chips */}
        {messages.length === 0 && (
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap", marginBottom: "16px" }}>
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                className="chip"
                style={{ fontSize: "13px" }}
                onClick={() => void send(s)}
              >
                {s}
              </button>
            ))}
          </div>
        )}

        {/* Chat thread */}
        {messages.length > 0 && (
          <div
            style={{
              display: "grid",
              gap: "12px",
              maxHeight: "360px",
              overflowY: "auto",
              marginBottom: "14px",
              paddingRight: "4px",
            }}
          >
            {messages.map((m) => (
              <div
                key={m.id}
                style={{
                  display: "flex",
                  justifyContent: m.role === "user" ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "82%",
                    padding: "12px 16px",
                    borderRadius: m.role === "user" ? "18px 18px 4px 18px" : "18px 18px 18px 4px",
                    background: m.role === "user" ? "var(--accent)" : "var(--bg-surface)",
                    color: m.role === "user" ? "var(--btn-primary-color)" : "var(--text-primary)",
                    fontSize: "14px",
                    lineHeight: 1.6,
                    border: "1px solid var(--border)",
                  }}
                >
                  {m.content}
                </div>
              </div>
            ))}
            {isLoading && (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div
                  style={{
                    padding: "12px 16px",
                    borderRadius: "18px 18px 18px 4px",
                    background: "var(--bg-surface)",
                    border: "1px solid var(--border)",
                    color: "var(--text-muted)",
                    fontSize: "14px",
                  }}
                >
                  <span style={{ display: "inline-flex", gap: "4px" }}>
                    <span style={{ animation: "pulse 1.2s ease-in-out infinite" }}>●</span>
                    <span style={{ animation: "pulse 1.2s ease-in-out infinite 0.2s" }}>●</span>
                    <span style={{ animation: "pulse 1.2s ease-in-out infinite 0.4s" }}>●</span>
                  </span>
                </div>
              </div>
            )}
            <div ref={bottomRef} />
          </div>
        )}

        {error && (
          <p style={{ margin: "0 0 10px", fontSize: "13px", color: "var(--danger)" }}>
            ⚠️ {error}
          </p>
        )}

        {/* Input */}
        <div style={{ display: "flex", gap: "8px" }}>
          <input
            className="field"
            style={{ flex: 1, fontSize: "14px", padding: "12px 16px" }}
            placeholder='Ask about your P&L… e.g. "What if revenue drops 20%?"'
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); void send(input); } }}
            disabled={isLoading}
            aria-label="Message to AI Advisor"
          />
          <button
            className="btn btn-primary"
            style={{ padding: "12px 18px", fontSize: "14px" }}
            onClick={() => void send(input)}
            disabled={isLoading || !input.trim()}
          >
            Send
          </button>
          {messages.length > 0 && (
            <button
              className="btn btn-muted btn-small"
              onClick={() => setMessages([])}
              title="Clear conversation"
            >
              Clear
            </button>
          )}
        </div>
      </TierGate>
    </div>
  );
}
