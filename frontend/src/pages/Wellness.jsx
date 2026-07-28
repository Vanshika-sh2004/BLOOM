import { useEffect, useState } from "react";
import {
  Heart,
  Flame,
  Trophy,
  Lightbulb,
  Scale,
  Bell,
  BellOff,
  Trash2,
  Plus,
  Lock,
  Sparkles,
} from "lucide-react";
import { api } from "../api";
import { Button, Card, Input } from "../components/ui";

const MOODS = [
  { value: 1, emoji: "\uD83D\uDE22", label: "Awful" },
  { value: 2, emoji: "\uD83D\uDE41", label: "Low" },
  { value: 3, emoji: "\uD83D\uDE10", label: "Okay" },
  { value: 4, emoji: "\uD83D\uDE42", label: "Good" },
  { value: 5, emoji: "\uD83D\uDE04", label: "Great" },
];

const SYMPTOMS = [
  "Cramps",
  "Headache",
  "Bloating",
  "Fatigue",
  "Acne",
  "Cravings",
  "Back pain",
  "Tender breasts",
];

export default function Wellness() {
  const [tip, setTip] = useState("");
  const [stats, setStats] = useState(null);
  const [moodItems, setMoodItems] = useState([]);
  const [mood, setMood] = useState(3);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [note, setNote] = useState("");
  const [weight, setWeight] = useState(null);
  const [weightInput, setWeightInput] = useState("");
  const [heightInput, setHeightInput] = useState("");
  const [reminders, setReminders] = useState([]);
  const [remLabel, setRemLabel] = useState("");
  const [remTime, setRemTime] = useState("09:00");
  const [insights, setInsights] = useState("");
  const [insightsBusy, setInsightsBusy] = useState(false);

  async function loadAll() {
    const [t, s, m, w, r] = await Promise.all([
      api("/tips"),
      api("/stats/streak"),
      api("/mood"),
      api("/weight"),
      api("/reminders"),
    ]);
    setTip(t.today);
    setStats(s);
    setMoodItems(m.items);
    setWeight(w);
    setHeightInput(w.height_cm || "");
    setReminders(r.items);
  }

  useEffect(() => {
    loadAll();
  }, []);

  async function getInsights() {
    setInsightsBusy(true);
    try {
      const res = await api("/ai/insights");
      setInsights(res.reply);
    } catch {
      setInsights("Could not load insights right now.");
    } finally {
      setInsightsBusy(false);
    }
  }

  async function saveMood() {
    await api("/mood", {
      method: "POST",
      body: { mood, symptoms: selectedSymptoms, note },
    });
    setNote("");
    setSelectedSymptoms([]);
    loadAll();
  }

  function toggleSymptom(s) {
    setSelectedSymptoms((prev) =>
      prev.includes(s) ? prev.filter((x) => x !== s) : [...prev, s]
    );
  }

  async function saveHeight() {
    await api("/profile", { method: "PUT", body: { height_cm: Number(heightInput) } });
    loadAll();
  }

  async function addWeight() {
    if (!weightInput) return;
    await api("/weight", { method: "POST", body: { weight_kg: Number(weightInput) } });
    setWeightInput("");
    loadAll();
  }

  async function addReminder() {
    if (!remLabel.trim()) return;
    await api("/reminders", { method: "POST", body: { label: remLabel, time: remTime } });
    setRemLabel("");
    loadAll();
  }

  async function toggleReminder(r) {
    await api(`/reminders/${r.id}`, { method: "PUT", body: { enabled: !r.enabled } });
    loadAll();
  }

  async function delReminder(id) {
    await api(`/reminders/${id}`, { method: "DELETE" });
    loadAll();
  }

  const bmiColor =
    weight?.bmi_category === "Healthy"
      ? "text-emerald-600"
      : weight?.bmi_category === "Underweight"
      ? "text-blue-500"
      : "text-amber-600";

  // Symptom frequency across recent mood logs.
  const symptomCounts = {};
  moodItems.forEach((m) =>
    m.symptoms.forEach((s) => (symptomCounts[s] = (symptomCounts[s] || 0) + 1))
  );
  const topSymptoms = Object.entries(symptomCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6);
  const maxSymptom = topSymptoms.length ? topSymptoms[0][1] : 1;

  return (
    <div className="space-y-8">
      <div className="animate-fade-up">
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-brown-700 text-shadow-soft flex items-center gap-3">
          <Heart className="w-10 h-10 text-rose-500" /> Wellness
        </h1>
        <p className="text-brown-400 text-lg mt-1">Track how you feel and celebrate your progress.</p>
      </div>

      {/* Tip of the day */}
      <div className="animate-fade-up rounded-[2rem] bg-gradient-to-r from-amber-200 to-cream-200 p-7 flex items-start gap-4 shadow">
        <span className="bg-white/70 rounded-2xl p-3 text-amber-600">
          <Lightbulb className="w-7 h-7" />
        </span>
        <div>
          <p className="text-sm uppercase tracking-widest text-brown-500">Tip of the day</p>
          <p className="text-xl font-display text-brown-700 mt-1">{tip}</p>
        </div>
      </div>

      {/* AI insights */}
      <Card
        title="AI Insights"
        icon={Sparkles}
        iconClass="bg-brand-100 text-brand-600"
        right={
          <button
            onClick={getInsights}
            disabled={insightsBusy}
            className="inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-sm font-medium bg-gradient-to-r from-brand-500 to-brand-600 text-white shadow-md disabled:opacity-50 transition active:scale-95"
          >
            <Sparkles className="w-4 h-4" />
            {insightsBusy ? "Analyzing..." : insights ? "Refresh" : "Analyze my data"}
          </button>
        }
      >
        {insights ? (
          <p className="text-brown-700 whitespace-pre-wrap leading-relaxed">{insights}</p>
        ) : (
          <p className="text-brown-400 text-sm">
            Get personalised insights from your logged food, water, mood and weight.
          </p>
        )}
      </Card>

      {/* Streak + achievements */}
      {stats && (
        <div className="grid lg:grid-cols-3 gap-6">
          <Card className="flex flex-col items-center justify-center text-center">
            <div className="relative">
              <Flame className="w-16 h-16 text-brand-500 animate-float" />
            </div>
            <p className="text-5xl font-display font-bold text-brown-700 mt-2">
              {stats.current_streak}
            </p>
            <p className="text-brown-400">day streak</p>
            <p className="text-sm text-brown-400 mt-2">
              {stats.total_logs} entries · {stats.active_days} active days
            </p>
          </Card>

          <Card title="Achievements" icon={Trophy} className="lg:col-span-2">
            <div className="grid sm:grid-cols-2 gap-3">
              {stats.achievements.map((a) => (
                <div
                  key={a.key}
                  className={`flex items-center gap-3 rounded-2xl p-3 border transition ${
                    a.earned
                      ? "bg-brand-50 border-brand-200"
                      : "bg-white/40 border-brown-100 opacity-70"
                  }`}
                >
                  <span
                    className={`rounded-xl p-2 ${
                      a.earned ? "bg-brand-500 text-white" : "bg-brown-200 text-white"
                    }`}
                  >
                    {a.earned ? <Trophy className="w-5 h-5" /> : <Lock className="w-5 h-5" />}
                  </span>
                  <div>
                    <p className="font-medium text-brown-700">{a.title}</p>
                    <p className="text-xs text-brown-400">{a.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      )}

      {/* Mood + symptoms */}
      <div className="grid lg:grid-cols-2 gap-8">
        <Card title="How do you feel today?" icon={Heart}>
          <div className="flex justify-between mb-5">
            {MOODS.map((m) => (
              <button
                key={m.value}
                onClick={() => setMood(m.value)}
                className={`flex flex-col items-center gap-1 rounded-2xl p-2 w-16 transition ${
                  mood === m.value ? "bg-brand-100 scale-110" : "hover:bg-cream-200"
                }`}
              >
                <span className="text-3xl">{m.emoji}</span>
                <span className="text-xs text-brown-500">{m.label}</span>
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2 mb-4">
            {SYMPTOMS.map((s) => (
              <button
                key={s}
                onClick={() => toggleSymptom(s)}
                className={`rounded-full px-3 py-1.5 text-sm transition ${
                  selectedSymptoms.includes(s)
                    ? "bg-brand-500 text-white"
                    : "bg-white/70 text-brown-500 hover:bg-brand-50"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
          <Input
            placeholder="Add a note (optional)"
            value={note}
            onChange={(e) => setNote(e.target.value)}
          />
          <Button onClick={saveMood} className="w-full mt-3">
            Save today's check-in
          </Button>
        </Card>

        <Card title="Symptom trends" icon={Heart}>
          {topSymptoms.length === 0 ? (
            <p className="text-brown-300 text-sm">Log your symptoms to see trends here.</p>
          ) : (
            <div className="space-y-3">
              {topSymptoms.map(([s, count]) => (
                <div key={s}>
                  <div className="flex justify-between text-sm text-brown-500 mb-1">
                    <span>{s}</span>
                    <span>{count}x</span>
                  </div>
                  <div className="h-3 bg-cream-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-brand-400 to-brand-600 transition-all duration-700"
                      style={{ width: `${(count / maxSymptom) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          )}
          <div className="mt-5 flex gap-1.5 items-end h-16">
            {moodItems.slice(0, 14).reverse().map((m, i) => (
              <div
                key={i}
                title={`${m.log_date}: ${m.mood}/5`}
                className="flex-1 bg-brand-300 rounded-t-md transition-all"
                style={{ height: `${(m.mood / 5) * 100}%` }}
              />
            ))}
          </div>
          <p className="text-xs text-brown-400 mt-1 text-center">Recent mood levels</p>
        </Card>
      </div>

      {/* Weight + BMI */}
      <Card title="Weight & BMI" icon={Scale}>
        <div className="grid sm:grid-cols-3 gap-6 items-center">
          <div className="text-center">
            <p className="text-5xl font-display font-bold text-brown-700">
              {weight?.bmi ?? "--"}
            </p>
            <p className={`font-medium ${bmiColor}`}>{weight?.bmi_category || "BMI"}</p>
          </div>
          <div className="space-y-2">
            <label className="text-sm text-brown-500">Height (cm)</label>
            <div className="flex gap-2">
              <Input
                type="number"
                value={heightInput}
                onChange={(e) => setHeightInput(e.target.value)}
                placeholder="e.g. 165"
              />
              <Button onClick={saveHeight}>Save</Button>
            </div>
            {!weight?.height_cm && (
              <p className="text-xs text-brown-400">Add height to calculate BMI.</p>
            )}
          </div>
          <div className="space-y-2">
            <label className="text-sm text-brown-500">Log weight (kg)</label>
            <div className="flex gap-2">
              <Input
                type="number"
                value={weightInput}
                onChange={(e) => setWeightInput(e.target.value)}
                placeholder="e.g. 60"
              />
              <Button onClick={addWeight}><Plus className="w-4 h-4" /></Button>
            </div>
          </div>
        </div>
        {weight?.items?.length > 1 && (
          <div className="mt-6 flex gap-1.5 items-end h-24">
            {weight.items.slice(-20).map((w, i) => {
              const vals = weight.items.map((x) => x.weight_kg);
              const min = Math.min(...vals) - 1;
              const max = Math.max(...vals) + 1;
              const h = ((w.weight_kg - min) / (max - min)) * 100;
              return (
                <div
                  key={i}
                  title={`${w.log_date}: ${w.weight_kg}kg`}
                  className="flex-1 bg-gradient-to-t from-brown-400 to-brand-400 rounded-t-md"
                  style={{ height: `${h}%` }}
                />
              );
            })}
          </div>
        )}
      </Card>

      {/* Reminders */}
      <Card title="Reminders" icon={Bell}>
        <div className="flex flex-col sm:flex-row gap-2 mb-4">
          <Input
            placeholder="e.g. Drink water, Take iron supplement"
            value={remLabel}
            onChange={(e) => setRemLabel(e.target.value)}
          />
          <Input
            type="time"
            className="sm:w-36"
            value={remTime}
            onChange={(e) => setRemTime(e.target.value)}
          />
          <Button onClick={addReminder}><Plus className="w-4 h-4" /></Button>
        </div>
        <ul className="space-y-2">
          {reminders.map((r) => (
            <li
              key={r.id}
              className="flex items-center justify-between bg-white/70 rounded-xl px-4 py-3"
            >
              <div className="flex items-center gap-3">
                <button onClick={() => toggleReminder(r)}>
                  {r.enabled ? (
                    <Bell className="w-5 h-5 text-brand-500" />
                  ) : (
                    <BellOff className="w-5 h-5 text-brown-300" />
                  )}
                </button>
                <div>
                  <p className={`font-medium ${r.enabled ? "text-brown-700" : "text-brown-300 line-through"}`}>
                    {r.label}
                  </p>
                  <p className="text-xs text-brown-400">{r.time}</p>
                </div>
              </div>
              <button onClick={() => delReminder(r.id)}>
                <Trash2 className="w-4 h-4 text-brown-300 hover:text-red-500" />
              </button>
            </li>
          ))}
          {reminders.length === 0 && (
            <p className="text-brown-300 text-sm">No reminders yet. Add one above.</p>
          )}
        </ul>
      </Card>
    </div>
  );
}
