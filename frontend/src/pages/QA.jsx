import { useEffect, useState } from "react";
import {
  MessageCircleQuestion,
  Stethoscope,
  ShieldCheck,
  Lightbulb,
  BookOpen,
  Sparkles,
} from "lucide-react";
import { api } from "../api";
import { useAuth } from "../auth";
import { Button, Card, Input, Textarea } from "../components/ui";

const CATEGORIES = {
  question: { label: "Questions", icon: MessageCircleQuestion, color: "brand" },
  advice: { label: "Advice", icon: Lightbulb, color: "amber" },
  general: { label: "General Knowledge", icon: BookOpen, color: "emerald" },
};

function CategoryBadge({ category }) {
  const c = CATEGORIES[category] || CATEGORIES.question;
  const Icon = c.icon;
  const styles = {
    brand: "bg-brand-100 text-brand-600",
    amber: "bg-amber-100 text-amber-700",
    emerald: "bg-emerald-100 text-emerald-700",
  };
  return (
    <span className={`inline-flex items-center gap-1 text-xs font-medium rounded-full px-2.5 py-1 ${styles[c.color]}`}>
      <Icon className="w-3.5 h-3.5" /> {c.label}
    </span>
  );
}

function AnswerBox({ questionId, questionTitle, questionBody, onAnswered }) {
  const [body, setBody] = useState("");
  const [busy, setBusy] = useState(false);
  const [drafting, setDrafting] = useState(false);

  async function submit(e) {
    e.preventDefault();
    if (!body.trim()) return;
    setBusy(true);
    try {
      await api(`/questions/${questionId}/answers`, { method: "POST", body: { body } });
      setBody("");
      onAnswered();
    } finally {
      setBusy(false);
    }
  }

  async function draft() {
    setDrafting(true);
    try {
      const res = await api("/ai/suggest-answer", {
        method: "POST",
        body: { title: questionTitle, body: questionBody },
      });
      setBody(res.reply);
    } catch {
      setBody("Could not generate a draft right now.");
    } finally {
      setDrafting(false);
    }
  }

  return (
    <form onSubmit={submit} className="mt-3 space-y-2">
      <Textarea
        rows={3}
        placeholder="Write a medical answer..."
        value={body}
        onChange={(e) => setBody(e.target.value)}
      />
      <div className="flex gap-2">
        <Button type="submit" disabled={busy}>Post answer</Button>
        <button
          type="button"
          onClick={draft}
          disabled={drafting}
          className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2.5 text-sm font-medium bg-brand-50 text-brand-700 hover:bg-brand-100 transition disabled:opacity-50"
        >
          <Sparkles className="w-4 h-4" /> {drafting ? "Drafting..." : "Draft with AI"}
        </button>
      </div>
    </form>
  );
}

export default function QA() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [postCategory, setPostCategory] = useState("question");
  const [filter, setFilter] = useState("all");

  async function load() {
    const path = filter === "all" ? "/questions" : `/questions?category=${filter}`;
    const data = await api(path);
    setItems(data.items);
  }

  useEffect(() => {
    load();
  }, [filter]);

  async function ask(e) {
    e.preventDefault();
    if (!title.trim() || !body.trim()) return;
    await api("/questions", {
      method: "POST",
      body: { title, body, category: postCategory },
    });
    setTitle("");
    setBody("");
    load();
  }

  const isDoctor = user?.role === "doctor";
  const postLabels = {
    question: "Post question",
    advice: "Share advice",
    general: "Share knowledge",
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-display font-bold text-brown-700 text-shadow-soft flex items-center gap-2">
          <Sparkles className="w-7 h-7 text-emerald-500" /> Community & Care
        </h1>
        <p className="text-brown-400">Ask anonymously, share advice, and learn together.</p>
      </div>

      {!isDoctor && (
        <Card title="Share with the community" icon={MessageCircleQuestion}>
          <div className="flex items-center gap-2 text-sm text-green-600 mb-3">
            <ShieldCheck className="w-4 h-4" />
            Your identity is never shown to doctors or other users.
          </div>
          <div className="flex flex-wrap gap-2 mb-3">
            {Object.entries(CATEGORIES).map(([key, c]) => {
              const Icon = c.icon;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setPostCategory(key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium transition ${
                    postCategory === key
                      ? "bg-brand-500 text-white shadow"
                      : "bg-white/70 text-brown-500 hover:bg-brand-50"
                  }`}
                >
                  <Icon className="w-4 h-4" /> {c.label}
                </button>
              );
            })}
          </div>
          <form onSubmit={ask} className="space-y-3">
            <Input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <Textarea
              rows={3}
              placeholder="Describe in detail..."
              value={body}
              onChange={(e) => setBody(e.target.value)}
            />
            <Button type="submit">{postLabels[postCategory]}</Button>
          </form>
        </Card>
      )}

      {isDoctor && (
        <div className="glass border border-brand-200 rounded-2xl p-4 flex items-center gap-2 text-brand-700">
          <Stethoscope className="w-5 h-5" />
          You're logged in as a doctor. Answer the anonymous posts below.
        </div>
      )}

      {/* Filter tabs */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={`rounded-full px-4 py-1.5 text-sm font-medium transition ${
            filter === "all" ? "bg-brown-500 text-white shadow" : "bg-white/70 text-brown-500 hover:bg-cream-200"
          }`}
        >
          All
        </button>
        {Object.entries(CATEGORIES).map(([key, c]) => {
          const Icon = c.icon;
          return (
            <button
              key={key}
              onClick={() => setFilter(key)}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition ${
                filter === key ? "bg-brown-500 text-white shadow" : "bg-white/70 text-brown-500 hover:bg-cream-200"
              }`}
            >
              <Icon className="w-4 h-4" /> {c.label}
            </button>
          );
        })}
      </div>

      <div className="space-y-4">
        {items.map((q) => (
          <Card key={q.id}>
            <div className="flex items-center justify-between gap-2">
              <CategoryBadge category={q.category} />
              <p className="text-xs text-brown-300">
                {"Anonymous \u00b7 " + new Date(q.created_at).toLocaleString()}
              </p>
            </div>
            <h3 className="text-lg font-display font-semibold text-brown-700 mt-2">{q.title}</h3>
            <p className="text-brown-500 mt-1 whitespace-pre-wrap">{q.body}</p>

            {q.answers.length > 0 && (
              <div className="mt-4 space-y-3">
                {q.answers.map((a) => (
                  <div key={a.id} className="bg-green-50 border-l-4 border-green-400 rounded-r-lg p-3">
                    <p className="text-sm font-medium text-green-700 flex items-center gap-1">
                      <Stethoscope className="w-4 h-4" /> Dr. {a.doctor_name}
                    </p>
                    <p className="text-gray-700 mt-1 whitespace-pre-wrap">{a.body}</p>
                  </div>
                ))}
              </div>
            )}

            {q.answers.length === 0 && !isDoctor && q.category === "question" && (
              <p className="text-sm text-brown-300 mt-3">Awaiting a doctor's answer.</p>
            )}

            {isDoctor && (
              <AnswerBox
                questionId={q.id}
                questionTitle={q.title}
                questionBody={q.body}
                onAnswered={load}
              />
            )}
          </Card>
        ))}
        {items.length === 0 && <p className="text-brown-300 text-sm">Nothing here yet — be the first to post.</p>}
      </div>
    </div>
  );
}
