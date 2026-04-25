import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Globe, Loader2, Eye, EyeOff, Phone, ShieldCheck } from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { useTheme } from "next-themes";
import { Sun, Moon } from "lucide-react";
import { useApp, languages } from "./AppContext";
import { toast } from "sonner";
import { supabase } from "./supabaseClient";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";

export function LoginPage() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const { theme, setTheme } = useTheme();
  const { t, language, setLanguage } = useApp();
  const navigate = useNavigate();

  const handleGoogleLogin = async () => {
    setLoading(true);
    toast.loading("Connecting to Google...", { id: "google" });
    const { error } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: window.location.origin + "/dashboard",
      },
    });
    if (error) {
      toast.error("Google sign-in failed: " + error.message, { id: "google" });
      setLoading(false);
    }
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      toast.error("Please enter email and password.");
      return;
    }
    setLoading(true);
    toast.loading("Signing in...", { id: "email-login" });
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    if (error) {
      toast.error("Sign in failed: " + error.message, { id: "email-login" });
      setLoading(false);
    } else {
      toast.success("Signed in successfully!", { id: "email-login" });
      navigate("/dashboard");
    }
  };

  const handlePhoneOTP = () => {
    toast.info("Phone OTP login coming soon!");
  };

  return (
    <div className="min-h-screen grid md:grid-cols-[40%_60%]">
      {/* Left Panel */}
      <div className="hidden md:flex flex-col justify-center items-center bg-gradient-to-br from-primary to-primary/80 text-white p-12">
        <div className="max-w-md space-y-8">
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur flex items-center justify-center">
              <span className="text-3xl font-bold">P</span>
            </div>
            <span className="text-3xl font-bold">ParkAssist</span>
          </div>

          <div>
            <h2 className="text-2xl font-semibold mb-2">Park smarter. Save time.</h2>
            <p className="text-blue-100">
              Join thousands of drivers who find and book parking in seconds
            </p>
          </div>

          <div className="space-y-4 pt-4">
            {["Real-time spots", "Instant booking", "Digital receipts"].map(item => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/20 flex items-center justify-center">
                  <span className="text-lg">✓</span>
                </div>
                <span>{item}</span>
              </div>
            ))}
          </div>

          {/* Operator Portal Link */}
          <div className="pt-4 border-t border-white/20">
            <Link
              to="/operator/login"
              className="flex items-center gap-3 p-3 rounded-xl bg-white/10 border border-white/20 hover:bg-white/20 transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-white/15 flex items-center justify-center group-hover:bg-white/25 transition-colors">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-medium text-sm">Are you an Operator?</p>
                <p className="text-blue-200 text-xs">Login to the Operator Portal →</p>
              </div>
            </Link>
          </div>

          {/* Language selector on left panel */}
          <div className="pt-4 border-t border-white/20">
            <p className="text-sm text-blue-200 mb-3">Choose Language / भाषा चुनें</p>
            <div className="flex flex-wrap gap-2">
              {languages.slice(0, 6).map(lang => (
                <button
                  key={lang.code}
                  onClick={() => { setLanguage(lang); toast.success(`Language: ${lang.name}`); }}
                  className={`px-2 py-1 rounded text-xs border transition-colors ${language.code === lang.code ? "bg-white text-primary border-white font-semibold" : "border-white/40 text-white/80 hover:border-white"}`}
                >
                  {lang.nativeName}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel */}
      <div className="flex items-center justify-center p-6 md:p-12 bg-background">
        <div className="w-full max-w-md space-y-6">

          {/* Top Bar */}
          <div className="flex justify-between items-center">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon" className="md:hidden">
                  <Globe className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48 max-h-60 overflow-y-auto">
                {languages.map(lang => (
                  <DropdownMenuItem
                    key={lang.code}
                    onClick={() => { setLanguage(lang); toast.success(`Language: ${lang.name}`); }}
                    className={language.code === lang.code ? "bg-primary/10 text-primary" : ""}
                  >
                    {lang.nativeName}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
            <div className="flex-1" />
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            >
              <Sun className="w-5 h-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
              <Moon className="absolute w-5 h-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
            </Button>
          </div>

          {/* Heading */}
          <div className="space-y-1">
            <h1 className="text-3xl font-bold">{t("welcome")}</h1>
            <p className="text-muted-foreground">Sign in to your account</p>
          </div>

          {/* Social Login Buttons */}
          <div className="space-y-3">
            {/* Continue with Google */}
            <Button
              variant="outline"
              className="w-full h-12 text-base font-medium gap-3 border hover:border-primary hover:bg-primary/5 transition-all"
              type="button"
              onClick={handleGoogleLogin}
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Connecting to Google...
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                  Continue with Google
                </>
              )}
            </Button>

            {/* Continue with Phone OTP */}
            <Button
              variant="outline"
              className="w-full h-12 text-base font-medium gap-3 border hover:border-primary hover:bg-primary/5 transition-all"
              type="button"
              onClick={handlePhoneOTP}
              disabled={loading}
            >
              <Phone className="w-5 h-5" />
              Continue with Phone OTP
            </Button>
          </div>

          {/* Divider — OR CONTINUE WITH EMAIL */}
          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-background px-2 text-muted-foreground tracking-wider">
                Or continue with email
              </span>
            </div>
          </div>

          {/* Email / Password Form */}
          <form onSubmit={handleEmailLogin} className="space-y-4">
            {/* Email Field */}
            <div className="space-y-2">
              <label htmlFor="email" className="text-sm font-medium">
                Email
              </label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                className="h-11"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={loading}
              />
            </div>

            {/* Password Field */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label htmlFor="password" className="text-sm font-medium">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-sm text-primary hover:underline font-medium"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  className="h-11 pr-10"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  disabled={loading}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Sign In Button */}
            <Button
              type="submit"
              className="w-full h-12 text-base font-semibold"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin mr-2" />
                  Signing in...
                </>
              ) : (
                "Sign In"
              )}
            </Button>
          </form>

          {/* Signup link */}
          <p className="text-center text-sm text-muted-foreground">
            {t("dontHaveAccount")}{" "}
            <Link to="/signup" className="text-primary hover:underline font-medium">
              {t("createOne")}
            </Link>
          </p>

          {/* Operator Portal Link (mobile-visible, desktop too) */}
          <div className="md:hidden">
            <Link
              to="/operator/login"
              className="flex items-center gap-3 p-3 rounded-xl border border-border bg-muted/50 hover:bg-muted transition-all group"
            >
              <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="font-medium text-sm">Are you an Operator?</p>
                <p className="text-muted-foreground text-xs">Login to Operator Portal →</p>
              </div>
            </Link>
          </div>

          {/* Language Selector */}
          <div className="pt-4 border-t border-border">
            <div className="flex flex-wrap gap-2 justify-center">
              {languages.map(lang => (
                <button
                  key={lang.code}
                  onClick={() => { setLanguage(lang); toast.success(`Language: ${lang.name}`); }}
                  className={`text-xs px-2 py-1 rounded border transition-colors ${language.code === lang.code ? "border-primary text-primary bg-primary/5 font-semibold" : "border-border text-muted-foreground hover:border-primary/50"}`}
                >
                  {lang.nativeName}
                </button>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
