import { useEffect, useRef, useState } from "react";
import { Apple, Droplet, Trash2, Plus, Trophy, PartyPopper, LayoutDashboard } from "lucide-react";
import { api } from "../api";
import { Button, Card, Input, Ring } from "../components/ui";
import { Confetti } from "../components/Decor";
import FoodSearch from "../components/FoodSearch";
import FactsTicker from "../components/FactsTicker";
import Carousel from "../components/Carousel";

const CALORIE_GOAL = 2000;
const WATER_GOAL = 2500;

export default function Dashboard() {
  const [food, setFood] = useState({ items: [], total_calories: 0 });
  const [water, setWater] = useState({ items: [], total_ml: 0 });
  const [name, setName] = useState("");
  const [calories, setCalories] = useState("");
  const [amount, setAmount] = useState("");
  const [celebration, setCelebration] = useState(null);
  const prevReached = useRef({ food: false, water: false });

  async function loadAll() {
    setFood(await api("/food"));
    setWater(await api("/water"));
  }

  useEffect(() => {
    loadAll();
  }, []);

  // Fire a congratulations notification when a goal is newly reached.
  useEffect(() => {
    const foodReached = food.total_calories >= CALORIE_GOAL;
    const waterReached = water.total_ml >= WATER_GOAL;
    if (foodReached && !prevReached.current.food) {
      setCelebration("You hit your calorie goal today! \uD83C\uDF89");
    } else if (waterReached && !prevReached.current.water) {
      setCelebration("Amazing \u2014 you reached your water goal! \uD83D\uDCA7");
    }
    prevReached.current = { food: foodReached, water: waterReached };
  }, [food.total_calories, water.total_ml]);

  useEffect(() => {
    if (!celebration) return;
    const t = setTimeout(() => setCelebration(null), 4000);
    return () => clearTimeout(t);
  }, [celebration]);

  async function addFood(e) {
    e.preventDefault();
    if (!name) return;
    await api("/food", {
      method: "POST",
      body: { name, calories: Number(calories) || 0 },
    });
    setName("");
    setCalories("");
    setFood(await api("/food"));
  }

  async function addFoodFromSearch(f) {
    await api("/food", {
      method: "POST",
      body: { name: f.name, calories: f.calories },
    });
    setFood(await api("/food"));
  }

  async function delFood(id) {
    await api(`/food/${id}`, { method: "DELETE" });
    setFood(await api("/food"));
  }

  async function addWater(ml) {
    await api("/water", { method: "POST", body: { amount_ml: ml } });
    setAmount("");
    setWater(await api("/water"));
  }

  async function delWater(id) {
    await api(`/water/${id}`, { method: "DELETE" });
    setWater(await api("/water"));
  }

  const calReached = food.total_calories >= CALORIE_GOAL;
  const waterReached = water.total_ml >= WATER_GOAL;

  return (
    <div className="space-y-6">
      {celebration && <Confetti />}
      {celebration && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-50 animate-pop">
          <div className="flex items-center gap-3 bg-white rounded-2xl shadow-2xl border border-brand-200 px-5 py-3">
            <span className="bg-brand-100 text-brand-600 rounded-xl p-2">
              <PartyPopper className="w-6 h-6" />
            </span>
            <div>
              <p className="font-display font-semibold text-brown-700">Congratulations!</p>
              <p className="text-sm text-brown-500">{celebration}</p>
            </div>
          </div>
        </div>
      )}

      <div className="animate-fade-up">
        <h1 className="text-4xl sm:text-5xl font-display font-bold text-brown-700 text-shadow-soft flex items-center gap-3">
          <LayoutDashboard className="w-10 h-10 text-brand-500" /> Your day at a glance
        </h1>
        <p className="text-brown-400 text-lg mt-1">Small steps, beautiful bloom. Keep it up!</p>
      </div>

      <div className="animate-fade-up">
        <FactsTicker />
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* FOOD */}
        <Card
          title="Food & Calories"
          icon={Apple}
          solid
          iconClass="bg-white/70 text-brand-600"
          className="relative overflow-hidden bg-gradient-to-br from-[#ffd8e6] to-[#f7b6cf] border border-brand-200/60"
          right={
            calReached && (
              <span className="flex items-center gap-1 text-sm font-medium text-green-600 bg-green-50 rounded-full px-3 py-1">
                <Trophy className="w-4 h-4" /> Goal met
              </span>
            )
          }
        >
          <Apple className="absolute -right-8 -bottom-8 w-52 h-52 text-brand-100 opacity-60" />
          <div className="relative flex items-center gap-7 mb-6">
            <Ring
              value={food.total_calories}
              max={CALORIE_GOAL}
              size={172}
              stroke={16}
              label={`${food.total_calories}`}
              sublabel={`/ ${CALORIE_GOAL} kcal`}
              color="#dd5c8f"
            />
            <div className="text-brown-500">
              <p className="font-medium text-brown-700 text-lg">Daily calorie goal</p>
              <p className="text-2xl font-display font-semibold text-brand-600">
                {Math.max(0, CALORIE_GOAL - food.total_calories)}
              </p>
              <p className="text-sm">kcal remaining</p>
            </div>
          </div>

          <div className="relative space-y-3 mb-4">
            <FoodSearch onPick={addFoodFromSearch} />
            <form onSubmit={addFood} className="flex gap-2">
              <Input placeholder="Or add manually..." value={name} onChange={(e) => setName(e.target.value)} />
              <Input
                type="number"
                placeholder="kcal"
                className="w-24"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
              />
              <Button type="submit"><Plus className="w-4 h-4" /></Button>
            </form>
          </div>

          <ul className="relative space-y-2 max-h-56 overflow-auto">
            {food.items.map((it) => (
              <li key={it.id} className="flex justify-between items-center bg-white/70 rounded-xl px-3 py-2">
                <span className="text-brown-700">{it.name}</span>
                <span className="flex items-center gap-3">
                  <span className="text-brand-600 font-medium">{it.calories} kcal</span>
                  <button onClick={() => delFood(it.id)}>
                    <Trash2 className="w-4 h-4 text-brown-300 hover:text-red-500" />
                  </button>
                </span>
              </li>
            ))}
            {food.items.length === 0 && <p className="text-brown-300 text-sm">No entries yet today.</p>}
          </ul>
        </Card>

        {/* WATER */}
        <Card
          title="Water Intake"
          icon={Droplet}
          solid
          iconClass="bg-white/70 text-blue-600"
          className="relative overflow-hidden bg-gradient-to-br from-[#cdeafb] to-[#a9d8f5] border border-blue-200/60"
          right={
            waterReached && (
              <span className="flex items-center gap-1 text-sm font-medium text-green-600 bg-green-50 rounded-full px-3 py-1">
                <Trophy className="w-4 h-4" /> Goal met
              </span>
            )
          }
        >
          <Droplet className="absolute -right-8 -bottom-8 w-52 h-52 text-blue-100 opacity-70" />
          <div className="relative flex items-center gap-7 mb-6">
            <Ring
              value={water.total_ml}
              max={WATER_GOAL}
              size={172}
              stroke={16}
              label={`${water.total_ml}`}
              sublabel={`/ ${WATER_GOAL} ml`}
              color="#4aa3df"
            />
            <div className="text-brown-500">
              <p className="font-medium text-brown-700 text-lg">Daily hydration goal</p>
              <p className="text-2xl font-display font-semibold text-blue-500">
                {Math.max(0, WATER_GOAL - water.total_ml)}
              </p>
              <p className="text-sm">ml to go</p>
            </div>
          </div>

          <div className="relative flex flex-wrap gap-2 mb-4">
            {[200, 300, 500].map((ml) => (
              <button
                key={ml}
                onClick={() => addWater(ml)}
                className="bg-blue-50 hover:bg-blue-100 text-blue-600 rounded-xl px-3 py-2 text-sm font-medium transition active:scale-95"
              >
                + {ml} ml
              </button>
            ))}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (Number(amount) > 0) addWater(Number(amount));
              }}
              className="flex gap-2"
            >
              <Input
                type="number"
                placeholder="custom ml"
                className="w-28"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
              />
              <Button type="submit"><Plus className="w-4 h-4" /></Button>
            </form>
          </div>

          <ul className="relative space-y-2 max-h-44 overflow-auto">
            {water.items.map((it) => (
              <li key={it.id} className="flex justify-between items-center bg-white/70 rounded-xl px-3 py-2">
                <span className="text-blue-600 font-medium">{it.amount_ml} ml</span>
                <button onClick={() => delWater(it.id)}>
                  <Trash2 className="w-4 h-4 text-brown-300 hover:text-red-500" />
                </button>
              </li>
            ))}
            {water.items.length === 0 && <p className="text-brown-300 text-sm">No water logged yet today.</p>}
          </ul>
        </Card>
      </div>

      <div className="animate-fade-up">
        <h2 className="text-2xl font-display font-semibold text-brown-700 mb-3">
          Inspiration for a healthy you
        </h2>
        <Carousel theme="wellness" />
      </div>
    </div>
  );
}
