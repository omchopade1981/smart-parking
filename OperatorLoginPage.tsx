import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, Loader2, ShieldCheck, BarChart3, Car } from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { toast } from "sonner";
import { supabase } from "./supabaseClient";

// Demo credentials – no real Supabase operator account needed
const DEMO_EMAIL = "operator@parkassist.in";
const DEMO_PASSWORD = "operator123";

export function OperatorLoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter your email and password.");
      return;
    }

    setLoading(true);

    // --- Demo mode shortcut ---
    if (email === DEMO_EMAIL && password === DEMO_PASSWORD) {
      toast.success("Welcome, Operator! Redirecting to dashboard...");
      sessionStorage.setItem("operatorDemo", "true");
      setTimeout(() => navigate("/operator/dashboard"), 800);
      setLoading(false);
      return;
    }

    // --- Real Supabase auth ---
    toast.loading("Signing in...", { id: "op-login" });
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      toast.error("Login failed: " + error.message, { id: "op-login" });
      setLoading(false);
      return;
    }
    const role = data.user?.user_metadata?.role;
    if (role !== "OPERATOR") {
      toast.error("This account does not have operator access.", { id: "op-login" });
      await supabase.auth.signOut();
      setLoading(false);
      return;
    }
    toast.success("Welcome, Operator!", { id: "op-login" });
    navigate("/operator/dashboard");
  };

  const fillDemo = () => {
    setEmail(DEMO_EMAIL);
    setPassword(DEMO_PASSWORD);
    toast.info("Demo credentials filled in!");
  };

  return (
    <div className="min-h-screen grid md:grid-cols-[42%_58%]">
      {/* ── Left Panel ── */}
      <div className="hidden md:flex flex-col justify-between bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 text-white p-12">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/10 backdrop-blur flex items-center justify-center border border-white/20">
            <span className="text-xl font-bold">P</span>
          </div>
          <span className="text-xl font-semibold tracking-tight">ParkAssist</span>
          <span className="ml-2 px-2 py-0.5 rounded-full bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-medium">
            Operator Portal
          </span>
        </div>

        <div className="space-y-8">
          <div>
            <h2 className="text-3xl font-bold leading-tight mb-3">
              Manage your parking lots<br />
              <span className="text-blue-400">with full control.</span>
            </h2>
            <p className="text-slate-400 text-base leading-relaxed">
              Monitor occupancy, update slot availability, and manage your
              parking facilities — all in one powerful dashboard.
            </p>
          </div>

          <div className="space-y-4">
            {[
              { icon: <BarChart3 className="w-5 h-5 text-blue-400" />, title: "Real-time Analytics", desc: "Track occupancy, revenue, and peak hours live" },
              { icon: <Car className="w-5 h-5 text-emerald-400" />, title: "Slot Management", desc: "Add, update, and mark slots available or occupied" },
              { icon: <ShieldCheck className="w-5 h-5 text-purple-400" />, title: "Secure Access", desc: "Role-based access control for operator accounts" },
            ].map((item) => (
              <div key={item.title} className="flex items-start gap-4 p-4 rounded-xl bg-white/5 border border-white/10 hover:bg-white/8 transition-colors">
                <div className="mt-0.5 w-9 h-9 rounded-lg bg-white/10 flex items-center justify-center flex-shrink-0">
                  {item.icon}
                </div>
                <div>
                  <p className="font-medium text-sm">{item.title}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{item.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <p className="text-slate-500 text-xs">
          © 2026 ParkAssist. Operator portal is for authorized personnel only.
        </p>
      </div>

      {/* ── Right Panel ── */}
      <div className="flex items-center justify-center p-6 md:p-16 bg-background">
        <div className="w-full max-w-md space-y-7">

          {/* Mobile logo */}
          <div className="flex md:hidden items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
              <span className="text-white font-bold text-sm">P</span>
            </div>
            <span className="font-semibold">ParkAssist Operator</span>
          </div>

          {/* Heading */}
          <div className="space-y-1">
            <div className="flex items-center gap-2 mb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-primary" />
              </div>
            </div>
            <h1 className="text-2xl font-bold">Operator Sign In</h1>
            <p className="text-muted-foreground text-sm">
              Sign in with your operator credentials to manage parking lots.
            </p>
          </div>

          {/* Demo Banner */}
          <div className="rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/40 p-4">
            <p className="text-sm font-medium text-blue-800 dark:text-blue-300 mb-1">🧪 Demo Access</p>
            <p className="text-xs text-blue-600 dark:text-blue-400 mb-3">
              <span className="font-mono">operator@parkassist.in</span> / <span className="font-mono">operator123</span>
            </p>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="text-xs border-blue-300 dark:border-blue-700 text-blue-700 dark:text-blue-300 hover:bg-blue-100 dark:hover:bg-blue-900"
              onClick={fillDemo}
            >
              Fill demo credentials
            </Button>
          </div>

          {/* Login Form */}
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="space-y-2">
              <label htmlFor="op-email" className="text-sm font-medium">
                Operator Email
              </label>
              <Input
                id="op-email"
                type="email"
                placeholder="you@parkassist.in"
                className="h-11"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
                autoComplete="username"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="op-password" className="text-sm font-medium">
                Password
              </label>
              <div className="relative">
                <Input
                  id="op-password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="h-11 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold bg-slate-900 hover:bg-slate-800 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100 text-white"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                "Sign In to Operator Portal"
              )}
            </Button>
          </form>

          <div className="text-center space-y-2 pt-2 border-t border-border">
            <p className="text-sm text-muted-foreground">
              Not an operator?{" "}
              <Link to="/login" className="text-primary hover:underline font-medium">
                Driver login
              </Link>
            </p>
            <p className="text-sm text-muted-foreground">
              <Link to="/" className="text-muted-foreground hover:text-foreground">
                ← Back to ParkAssist
              </Link>
            </p>
          </div>

        </div>
      </div>
    </div>
  );
}
