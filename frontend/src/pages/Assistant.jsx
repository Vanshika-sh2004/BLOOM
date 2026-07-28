import { useEffect, useRef, useState } from "react";
import { Sparkles, Send, Bot, User as UserIcon, Info } from "lucide-react";
import { api } from "../api";

const SUGGESTIONS = [
  "What foods help with period cramps?",
  "How much water should I drink daily?",
  "Tips to improve my sleep",
  "What is the follicular phase?",
];

export default function Assistant() {
  const [enabled, setEnabled] = useState(true);
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content:
        "Hi! I'm Bloom, your wellness assistant \uD83C\uDF38 Ask me anything about your cycle, nutrition, hydration, or general wellbeing. (I'm not a doctor \u2014 please see a professional for medical concerns.)",
    },
  ]);
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const endRef = useRef(null);

  useEffect(() => {
    api("/ai/status")
      .then((d) => setEnabled(d.enabled))
      .catch(() => setEnabled(false));
  }, []);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, busy]);

  async function send(text) {
    const content = (text ?? input).trim();
    if (!content || busy) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setBusy(true);
    try {
      const res = await api("/ai/chat", {
        method: "POST",
        body: { messages: next.filter((m) => m.role !== "system") },
      });
      setMessages([...next, { role: "assistant", content: res.reply }]);
      setEnabled(res.enabled);
    } catch {
      setMessages([
        ...next,
        { role: "assistant", content: "Something went wrong. Please try again." },
      ]);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="animate-fade-up">
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-brown-700 text-shadow-soft flex items-center gap-3">
          <Sparkles className="w-9 h-9 text-violet-500" /> AI Assistant
        </h1>
        <p className="text-brown-500 text-lg mt-1">Your friendly, always-on wellness companion.</p>
      </div>

      {!enabled && (
        <div className="flex items-start gap-2 bg-amber-100 border border-amber-300 rounded-2xl p-4 text-amber-800">
          <Info className="w-5 h-5 mt-0.5 shrink-0" />
          <p className="text-sm">
            The AI is not configured on this device. Set an <b>AI_API_KEY</b> environment
            variable on a machine with internet to enable smart replies. You can still send
            messages, but you'll get a setup reminder.
          </p>
        </div>
      )}

      <div className="glass rounded-3xl border border-white/60 shadow-lg p-4 sm:p-6">
        <div className="space-y-4 max-h-[52vh] overflow-auto pr-1">
          {messages.map((m, i) => (
            <div
              key={i}
              className={`flex gap-3 animate-fade-up ${
                m.role === "user" ? "flex-row-reverse" : ""
              }`}
            >
              <span
                className={`shrink-0 rounded-xl p-2 h-9 w-9 flex items-center justify-center ${
                  m.role === "user"
                    ? "bg-brown-500 text-white"
                    : "bg-brand-500 text-white"
                }`}
              >
                {m.role === "user" ? <UserIcon className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
              </span>
              <div
                className={`rounded-2xl px-4 py-2.5 whitespace-pre-wrap leading-relaxed max-w-[80%] ${
                  m.role === "user"
                    ? "bg-brown-500 text-white rounded-tr-sm"
                    : "bg-white text-brown-700 rounded-tl-sm shadow-sm"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}
          {busy && (
            <div className="flex gap-3">
              <span className="shrink-0 rounded-xl p-2 h-9 w-9 flex items-center justify-center bg-brand-500 text-white">
                <Bot className="w-4 h-4" />
              </span>
              <div className="bg-white rounded-2xl px-4 py-3 shadow-sm flex gap-1">
                <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce" />
                <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce [animation-delay:0.15s]" />
                <span className="w-2 h-2 bg-brand-400 rounded-full animate-bounce [animation-delay:0.3s]" />
              </div>
            </div>
          )}
          <div ref={endRef} />
        </div>

        {messages.length <= 1 && (
          <div className="flex flex-wrap gap-2 mt-4">
            {SUGGESTIONS.map((s) => (
              <button
                key={s}
                onClick={() => send(s)}
                className="text-sm bg-brand-50 hover:bg-brand-100 text-brand-700 rounded-full px-3 py-1.5 transition"
              >
                {s}
              </button>
            ))}
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault();
            send();
          }}
          className="flex gap-2 mt-4"
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about your health..."
            className="flex-1 rounded-2xl border border-brown-200 bg-white px-4 py-3 text-brown-700 focus:outline-none focus:ring-2 focus:ring-brand-300"
          />
          <button
            type="submit"
            disabled={busy}
            className="bg-gradient-to-r from-brand-500 to-brand-600 text-white rounded-2xl px-5 shadow-md disabled:opacity-50 transition active:scale-95"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>
    </div>
  );
}
