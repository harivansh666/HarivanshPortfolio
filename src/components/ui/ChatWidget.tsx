"use client";

import { FormEvent, useMemo, useState } from "react";
import { Bot, MessageCircle, SendHorizontal, User, X } from "lucide-react";

type UiMessage = {
  role: "user" | "assistant";
  content: string;
};

const starterPrompts = [
  "Tell me about your most impactful project.",
  "What kind of roles are you currently open to?",
  "Which backend technologies do you work with?",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<UiMessage[]>([
    {
      role: "assistant",
      content:
        "Hi, I am Harivansh AI. Ask me about my projects, experience, skills, or collaboration.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const canSend = useMemo(() => input.trim().length > 0 && !loading, [input, loading]);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const nextMessages: UiMessage[] = [...messages, { role: "user", content: trimmed }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: nextMessages }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data?.error || "Chat request failed");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.reply || "No response generated." },
      ]);
    } catch (error) {
      const errorMessage =
        error instanceof Error ? error.message : "Something went wrong while contacting chat API.";
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: `I could not reply right now: ${errorMessage}`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await sendMessage(input);
  }

  return (
    <>
      <button
        onClick={() => setOpen((prev) => !prev)}
        className="fixed w-14 h-14 rounded-full shadow-lg transition-transform hover:scale-105"
        style={{
          bottom: "24px",
          right: "24px",
          zIndex: 5000,
          background: "var(--color-accent, #7c3aed)",
          border: "1px solid rgba(255,255,255,0.28)",
          color: "#ffffff",
        }}
        aria-label={open ? "Close chat" : "Open chat"}
        title="Open AI chat"
      >
        <span className="flex items-center justify-center">
          {open ? <X size={22} /> : <MessageCircle size={22} />}
        </span>
      </button>

      {open && (
        <div
          className="fixed w-[calc(100vw-2rem)] max-w-md rounded-2xl overflow-hidden"
          style={{
            bottom: "96px",
            right: "24px",
            zIndex: 5000,
            background: "var(--color-surface, #0b1020)",
            border: "1px solid var(--color-border, rgba(255,255,255,0.14))",
          }}
        >
          <div
            className="px-4 py-3 flex items-center justify-between"
            style={{ background: "var(--color-surface-2)", borderBottom: "1px solid var(--color-border)" }}
          >
            <div className="flex items-center gap-2">
              <Bot size={16} className="text-accent-light" />
              <p className="text-sm font-semibold" style={{ color: "var(--color-text)" }}>
                Harivansh AI
              </p>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="p-1 rounded-md"
              style={{ color: "var(--color-text-muted)" }}
              aria-label="Close chat panel"
            >
              <X size={16} />
            </button>
          </div>

          <div className="p-3">
            <div className="space-y-3 h-80 overflow-y-auto pr-1">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex gap-2 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {message.role === "assistant" && (
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(6,214,255,0.12)", border: "1px solid rgba(6,214,255,0.35)" }}
                    >
                      <Bot size={14} color="#06d6ff" />
                    </div>
                  )}
                  <div
                    className="max-w-[82%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap"
                    style={{
                      background: message.role === "user" ? "rgba(124,58,237,0.16)" : "var(--color-surface-2)",
                      border:
                        message.role === "user"
                          ? "1px solid rgba(124,58,237,0.35)"
                          : "1px solid var(--color-border)",
                      color: "var(--color-text)",
                    }}
                  >
                    {message.content}
                  </div>
                  {message.role === "user" && (
                    <div
                      className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                      style={{ background: "rgba(124,58,237,0.16)", border: "1px solid rgba(124,58,237,0.4)" }}
                    >
                      <User size={14} color="#b794f4" />
                    </div>
                  )}
                </div>
              ))}
              {loading && (
                <div className="text-xs px-1" style={{ color: "var(--color-text-subtle)" }}>
                  Harivansh AI is typing...
                </div>
              )}
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {starterPrompts.map((prompt) => (
                <button
                  key={prompt}
                  onClick={() => sendMessage(prompt)}
                  disabled={loading}
                  className="text-[11px] px-2.5 py-1.5 rounded-full transition-colors"
                  style={{
                    background: "var(--color-surface-2)",
                    border: "1px solid var(--color-border)",
                    color: "var(--color-text-muted)",
                  }}
                >
                  {prompt}
                </button>
              ))}
            </div>

            <form onSubmit={onSubmit} className="mt-3 flex gap-2">
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="Ask me anything..."
                className="flex-1 rounded-xl px-3 py-2 text-xs outline-none"
                style={{
                  background: "var(--color-surface-2)",
                  border: "1px solid var(--color-border)",
                  color: "var(--color-text)",
                }}
                maxLength={1200}
              />
              <button
                type="submit"
                disabled={!canSend}
                className="px-3 py-2 rounded-xl text-xs font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
                style={{ background: "var(--color-accent)", color: "#050510" }}
              >
                <span className="inline-flex items-center gap-1">
                  Send <SendHorizontal size={12} />
                </span>
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
