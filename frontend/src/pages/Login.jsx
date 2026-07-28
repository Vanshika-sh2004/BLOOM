import { useMemo, useState } from "react";
import { Check, Flower2, X } from "lucide-react";
import { useAuth } from "../auth";
import { Button, Input } from "../components/ui";
import { FlowerField, WellnessIllustration } from "../components/Decor";

function Rule({ ok, label }) {
  return (
    <li className={`flex items-center gap-2 text-sm ${ok ? "text-green-600" : "text-brown-400"}`}>
      {ok ? <Check className="w-4 h-4" /> : <X className="w-4 h-4" />}
      {label}
    </li>
  );
}

export default function Login() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("user");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const checks = useMemo(
    () => ({
      length: password.length >= 8,
      letter: /[A-Za-z]/.test(password),
      number: /\d/.test(password),
      username: username.trim().length >= 3,
    }),
    [password, username]
  );
  const passwordValid = checks.length && checks.letter && checks.number;
  const canRegister = passwordValid && checks.username;

  async function submit(e) {
    e.preventDefault();
    setError("");
    if (mode === "register" && !canRegister) {
      setError("Please meet all the requirements below.");
      return;
    }
    setBusy(true);
    try {
      if (mode === "login") await login(username, password);
      else await register(username, password, role);
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <FlowerField />
      <div className="grid md:grid-cols-2 gap-0 w-full max-w-4xl glass rounded-[2rem] overflow-hidden shadow-[0_25px_70px_-25px_rgba(139,90,60,0.5)] border border-white/60 animate-bloom">
        {/* Left: brand / illustration */}
        <div className="hidden md:flex flex-col items-center justify-center bg-gradient-to-br from-[#cfe8fb] via-brand-100 to-brand-200 p-8 text-center">
          <WellnessIllustration className="w-56 h-48 animate-float" />
          <h1 className="text-4xl font-display font-bold text-brown-700 mt-2 text-shadow-soft">
            Bloom
          </h1>
          <p className="text-brown-500 mt-2 max-w-xs">
            Nourish your body, track your cycle, and grow with a caring community.
          </p>
        </div>

        {/* Right: form */}
        <div className="p-8 sm:p-10 bg-[#eef6fc]/80">
          <div className="flex items-center gap-2 mb-6 md:hidden">
            <div className="bg-brand-500 rounded-2xl p-2.5">
              <Flower2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-display font-bold text-brown-700">Bloom</h1>
          </div>

          <div className="flex mb-6 bg-brown-200/40 rounded-xl p-1">
            {["login", "register"].map((m) => (
              <button
                key={m}
                onClick={() => {
                  setMode(m);
                  setError("");
                }}
                className={`flex-1 py-2 rounded-lg text-sm font-medium capitalize transition ${
                  mode === m
                    ? "bg-white text-brand-600 shadow"
                    : "text-brown-500 hover:text-brown-700"
                }`}
              >
                {m === "login" ? "Log in" : "Sign up"}
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="space-y-4">
            <Input
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
            />
            <Input
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            {mode === "register" && (
              <>
                <ul className="space-y-1 bg-white/60 rounded-xl p-3">
                  <Rule ok={checks.username} label="Username at least 3 characters" />
                  <Rule ok={checks.length} label="Password at least 8 characters" />
                  <Rule ok={checks.letter} label="Contains a letter" />
                  <Rule ok={checks.number} label="Contains a number" />
                </ul>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-white/80 border border-brown-200 rounded-xl px-4 py-2.5 text-brown-700"
                >
                  <option value="user">I'm here to track my health</option>
                  <option value="doctor">I'm a doctor (answer questions)</option>
                </select>
              </>
            )}

            {error && (
              <p className="text-red-500 text-sm bg-red-50 rounded-lg px-3 py-2">{error}</p>
            )}
            <Button
              type="submit"
              className="w-full"
              disabled={busy || (mode === "register" && !canRegister)}
            >
              {busy ? "Please wait..." : mode === "login" ? "Log in" : "Create account"}
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
