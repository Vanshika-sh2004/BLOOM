import { useEffect, useState } from "react";
import { CalendarHeart, Trash2, Egg, Sparkles, Droplets } from "lucide-react";
import { api } from "../api";
import { Button, Card, Input, Textarea } from "../components/ui";
import Carousel from "../components/Carousel";

function fmt(iso) {
  return new Date(iso).toLocaleDateString(undefined, {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
}

export default function Periods() {
  const [items, setItems] = useState([]);
  const [prediction, setPrediction] = useState(null);
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [symptoms, setSymptoms] = useState("");

  async function load() {
    const data = await api("/periods");
    setItems(data.items);
    try {
      setPrediction(await api("/cycle/predictions"));
    } catch {
      setPrediction(null);
    }
  }

  useEffect(() => {
    load();
  }, []);

  async function add(e) {
    e.preventDefault();
    if (!startDate) return;
    await api("/periods", {
      method: "POST",
      body: { start_date: startDate, end_date: endDate || null, symptoms },
    });
    setStartDate("");
    setEndDate("");
    setSymptoms("");
    load();
  }

  async function del(id) {
    await api(`/periods/${id}`, { method: "DELETE" });
    load();
  }

  return (
    <div className="space-y-8">
      <div className="animate-fade-up">
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-brown-700 text-shadow-soft flex items-center gap-3">
          <CalendarHeart className="w-10 h-10 text-sky-500" /> Cycle Tracker
        </h1>
        <p className="text-brown-400 text-lg mt-1">
          Log your cycle, spot patterns, and plan ahead with care.
        </p>
      </div>

      {prediction?.has_data && (
        <div className="grid sm:grid-cols-3 gap-4 animate-fade-up">
          <div className="rounded-[1.75rem] p-6 bg-gradient-to-br from-brand-500 to-brand-600 text-white shadow-lg">
            <div className="flex items-center gap-2 text-white/80 text-sm">
              <Droplets className="w-4 h-4" /> Next period
            </div>
            <p className="text-2xl font-display font-bold mt-2">{fmt(prediction.next_period)}</p>
            <p className="text-white/80 text-sm mt-1">
              {prediction.days_until_next >= 0
                ? `in ${prediction.days_until_next} days`
                : `${Math.abs(prediction.days_until_next)} days ago`}
            </p>
          </div>
          <div className="rounded-[1.75rem] p-6 bg-gradient-to-br from-emerald-400 to-emerald-500 text-white shadow-lg">
            <div className="flex items-center gap-2 text-white/80 text-sm">
              <Sparkles className="w-4 h-4" /> Fertile window
            </div>
            <p className="text-xl font-display font-bold mt-2 leading-tight">
              {fmt(prediction.fertile_start)} – {fmt(prediction.fertile_end)}
            </p>
            <p className="text-white/80 text-sm mt-1">Higher chance of conception</p>
          </div>
          <div className="rounded-[1.75rem] p-6 bg-gradient-to-br from-brown-400 to-brown-500 text-white shadow-lg">
            <div className="flex items-center gap-2 text-white/80 text-sm">
              <Egg className="w-4 h-4" /> Ovulation
            </div>
            <p className="text-2xl font-display font-bold mt-2">{fmt(prediction.ovulation)}</p>
            <p className="text-white/80 text-sm mt-1">~{prediction.cycle_length}-day cycle</p>
          </div>
        </div>
      )}

      <div className="grid lg:grid-cols-2 gap-8">
      <Card
        title="Log a Period"
        icon={CalendarHeart}
        solid
        iconClass="bg-white/70 text-brand-600"
        className="bg-gradient-to-br from-[#ffd8e6] to-[#f7b6cf] border border-brand-200/60"
      >
        <form onSubmit={add} className="space-y-3">
          <div>
            <label className="text-sm text-gray-600">Start date</label>
            <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
          </div>
          <div>
            <label className="text-sm text-gray-600">End date (optional)</label>
            <Input type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
          </div>
          <div>
            <label className="text-sm text-gray-600">Symptoms / notes</label>
            <Textarea
              rows={3}
              placeholder="cramps, mood, flow..."
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
            />
          </div>
          <Button type="submit" className="w-full">Save entry</Button>
        </form>

        {!prediction?.has_data && (
          <div className="mt-4 bg-brand-50 rounded-xl p-3 text-sm text-brand-700">
            Log a couple of periods to unlock cycle, fertile-window and ovulation predictions.
          </div>
        )}
      </Card>

      <Card
        title="History"
        solid
        className="bg-gradient-to-br from-[#cfe8fb] to-[#a9d8f5] border border-blue-200/60"
      >
        <ul className="space-y-3 max-h-96 overflow-auto">
          {items.map((it) => (
            <li key={it.id} className="border border-brand-100 rounded-lg p-3">
              <div className="flex justify-between items-start">
                <div>
                  <p className="font-medium text-gray-800">
                    {it.start_date}
                    {it.end_date ? ` \u2192 ${it.end_date}` : ""}
                  </p>
                  {it.symptoms && <p className="text-sm text-gray-500 mt-1">{it.symptoms}</p>}
                </div>
                <button onClick={() => del(it.id)}>
                  <Trash2 className="w-4 h-4 text-gray-400 hover:text-red-500" />
                </button>
              </div>
            </li>
          ))}
          {items.length === 0 && <p className="text-brown-400 text-sm">No periods logged yet.</p>}
        </ul>
      </Card>
      </div>

      <div className="animate-fade-up">
        <h2 className="text-2xl font-display font-semibold text-brown-700 mb-3">
          Care tips through your cycle
        </h2>
        <Carousel theme="cycle" />
      </div>
    </div>
  );
}
