import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Eye, EyeOff, Car, Bike, Truck, Loader2, CheckCircle2, Mail } from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Progress } from "./progress";
import { useApp } from "./AppContext";
import { toast } from "sonner";
import { supabase } from "./supabaseClient";

export function SignupPage() {
  const [step, setStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<"DRIVER" | "OPERATOR">("DRIVER");
  const [loading, setLoading] = useState(false);
  const [signupComplete, setSignupComplete] = useState(false);
  
  // Step 1 - Account Details
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Step 2 - Profile
  const [vehicleType, setVehicleType] = useState("CAR");
  const [vehicleNumber, setVehicleNumber] = useState("");
  const [city, setCity] = useState("");

  const { setUser } = useApp();
  const navigate = useNavigate();

  const progress = signupComplete ? 100 : (step / 2) * 100;

  const handleStep1Submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (password.length < 6) {
      toast.error("Password must be at least 6 characters");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Passwords do not match");
      return;
    }
    setStep(2);
  };

  const handleStep2Submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone: `+91 ${phone}`,
          role,
          vehicle_type: vehicleType,
          vehicle_number: vehicleNumber,
          city,
        },
        emailRedirectTo: window.location.origin + "/login",
      },
    });

    setLoading(false);

    if (error) {
      if (error.message.includes("already registered")) {
        toast.error("This email is already registered. Please login instead.");
      } else {
        toast.error(error.message);
      }
      return;
    }

    if (data.user) {
      // If email confirmation is required, user won't be auto-logged in
      if (data.user.identities?.length === 0) {
        toast.error("This email is already registered. Please login instead.");
        return;
      }

      setSignupComplete(true);
      toast.success("Account created! Please check your email to confirm.");
    }
  };

  // Email confirmation success screen
  if (signupComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-white dark:from-[#0F172A] dark:to-[#1E293B]">
        <div className="w-full max-w-md text-center space-y-6">
          <div className="mx-auto w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center">
            <Mail className="w-10 h-10 text-primary" />
          </div>
          <h1 className="text-3xl font-bold">Check Your Email</h1>
          <p className="text-muted-foreground text-lg">
            We've sent a confirmation link to
          </p>
          <p className="text-xl font-semibold text-primary">{email}</p>
          <div className="bg-white dark:bg-card rounded-xl p-6 border border-border space-y-4">
            <div className="flex items-start gap-3 text-left">
              <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">
                Click the link in the email to confirm your account
              </p>
            </div>
            <div className="flex items-start gap-3 text-left">
              <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">
                After confirming, come back and login with your credentials
              </p>
            </div>
            <div className="flex items-start gap-3 text-left">
              <CheckCircle2 className="w-5 h-5 text-muted-foreground/40 mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">
                Didn't receive it? Check your spam folder
              </p>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <Link to="/login">
              <Button className="w-full h-12">Go to Login</Button>
            </Link>
            <button
              type="button"
              onClick={async () => {
                setLoading(true);
                const { error } = await supabase.auth.resend({
                  type: "signup",
                  email,
                });
                setLoading(false);
                if (error) {
                  toast.error(error.message);
                } else {
                  toast.success("Confirmation email resent!");
                }
              }}
              disabled={loading}
              className="text-sm text-primary hover:underline"
            >
              {loading ? "Sending..." : "Resend confirmation email"}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-6 bg-gradient-to-br from-blue-50 to-white dark:from-[#0F172A] dark:to-[#1E293B]">
      <div className="w-full max-w-2xl">
        {/* Header */}
        <div className="text-center mb-8">
          <Link to="/" className="inline-flex items-center gap-2 mb-4">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white text-xl font-bold">P</span>
            </div>
            <span className="text-2xl font-bold">ParkAssist</span>
          </Link>
          <h1 className="text-3xl font-bold mt-4">Create Account</h1>
          <p className="text-muted-foreground mt-2">Join thousands of smart parkers</p>
        </div>

        {/* Role Toggle */}
        <div className="flex gap-2 mb-6 p-1 bg-muted rounded-lg">
          <button
            type="button"
            onClick={() => setRole("DRIVER")}
            className={`flex-1 py-2 px-4 rounded-md transition-colors ${
              role === "DRIVER" ? "bg-white dark:bg-card shadow-sm" : "hover:bg-white/50 dark:hover:bg-card/50"
            }`}
          >
            Driver
          </button>
          <button
            type="button"
            onClick={() => setRole("OPERATOR")}
            className={`flex-1 py-2 px-4 rounded-md transition-colors ${
              role === "OPERATOR" ? "bg-white dark:bg-card shadow-sm" : "hover:bg-white/50 dark:hover:bg-card/50"
            }`}
          >
            Operator
          </button>
        </div>

        {/* Progress Bar */}
        <div className="mb-8">
          <div className="flex justify-between text-sm mb-2">
            <span className={step >= 1 ? "text-primary font-medium" : "text-muted-foreground"}>
              Step 1: Account
            </span>
            <span className={step >= 2 ? "text-primary font-medium" : "text-muted-foreground"}>
              Step 2: Profile & Submit
            </span>
          </div>
          <Progress value={progress} className="h-2" />
        </div>

        {/* Form Card */}
        <div className="bg-white dark:bg-card rounded-xl shadow-lg p-8 border border-border">
          {/* Step 1 - Account Details */}
          {step === 1 && (
            <form onSubmit={handleStep1Submit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="fullName">Full Name</Label>
                <Input
                  id="fullName"
                  placeholder="John Doe"
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number</Label>
                <div className="flex gap-2">
                  <Input
                    className="w-20"
                    value="+91"
                    disabled
                  />
                  <Input
                    id="phone"
                    placeholder="98765 43210"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    minLength={6}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                <div className="flex gap-1 mt-2">
                  <div className={`h-1 flex-1 rounded ${password.length >= 6 ? "bg-secondary" : "bg-muted"}`} />
                  <div className={`h-1 flex-1 rounded ${password.length >= 8 ? "bg-secondary" : "bg-muted"}`} />
                  <div className={`h-1 flex-1 rounded ${password.length >= 10 && /[A-Z]/.test(password) ? "bg-secondary" : "bg-muted"}`} />
                  <div className={`h-1 flex-1 rounded ${password.length >= 12 && /[A-Z]/.test(password) && /[0-9]/.test(password) ? "bg-secondary" : "bg-muted"}`} />
                </div>
                <p className="text-xs text-muted-foreground">Minimum 6 characters</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirmPassword">Confirm Password</Label>
                <Input
                  id="confirmPassword"
                  type="password"
                  placeholder="••••••••"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <Button type="submit" className="w-full h-12">
                Continue →
              </Button>
            </form>
          )}

          {/* Step 2 - Profile Setup & Submit */}
          {step === 2 && (
            <form onSubmit={handleStep2Submit} className="space-y-6">
              {role === "DRIVER" && (
                <>
                  <div className="space-y-2">
                    <Label>Vehicle Type</Label>
                    <RadioGroup value={vehicleType} onValueChange={setVehicleType}>
                      <div className="grid grid-cols-3 gap-4">
                        <label className={`flex flex-col items-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition-colors ${vehicleType === "CAR" ? "border-primary bg-primary/5" : "border-border"}`}>
                          <RadioGroupItem value="CAR" id="car" className="sr-only" />
                          <Car className="w-8 h-8" />
                          <span className="text-sm">Car</span>
                        </label>
                        <label className={`flex flex-col items-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition-colors ${vehicleType === "BIKE" ? "border-primary bg-primary/5" : "border-border"}`}>
                          <RadioGroupItem value="BIKE" id="bike" className="sr-only" />
                          <Bike className="w-8 h-8" />
                          <span className="text-sm">Motorcycle</span>
                        </label>
                        <label className={`flex flex-col items-center gap-2 p-4 border-2 rounded-lg cursor-pointer transition-colors ${vehicleType === "SUV" ? "border-primary bg-primary/5" : "border-border"}`}>
                          <RadioGroupItem value="SUV" id="suv" className="sr-only" />
                          <Truck className="w-8 h-8" />
                          <span className="text-sm">SUV</span>
                        </label>
                      </div>
                    </RadioGroup>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="vehicleNumber">Vehicle Number</Label>
                    <Input
                      id="vehicleNumber"
                      placeholder="MH 12 AB 1234"
                      value={vehicleNumber}
                      onChange={(e) => setVehicleNumber(e.target.value)}
                      required
                    />
                    <p className="text-xs text-muted-foreground">Format: MH 12 AB 1234</p>
                  </div>
                </>
              )}

              <div className="space-y-2">
                <Label htmlFor="city">Preferred City</Label>
                <select
                  id="city"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  required
                >
                  <option value="">Select a city</option>
                  <option value="mumbai">Mumbai</option>
                  <option value="delhi">Delhi</option>
                  <option value="bangalore">Bangalore</option>
                  <option value="hyderabad">Hyderabad</option>
                  <option value="pune">Pune</option>
                  <option value="chennai">Chennai</option>
                  <option value="kolkata">Kolkata</option>
                </select>
              </div>

              {/* Summary */}
              <div className="bg-muted/50 rounded-lg p-4 space-y-2">
                <h3 className="font-semibold text-sm">Account Summary</h3>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <span className="text-muted-foreground">Name:</span>
                  <span>{fullName}</span>
                  <span className="text-muted-foreground">Email:</span>
                  <span>{email}</span>
                  <span className="text-muted-foreground">Phone:</span>
                  <span>+91 {phone}</span>
                  <span className="text-muted-foreground">Role:</span>
                  <span>{role}</span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button type="button" variant="outline" onClick={() => setStep(1)} className="flex-1" disabled={loading}>
                  Back
                </Button>
                <Button type="submit" className="flex-1" disabled={loading}>
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Creating Account...
                    </>
                  ) : (
                    "Create Account"
                  )}
                </Button>
              </div>
            </form>
          )}

          {/* Terms & Privacy */}
          {step === 1 && (
            <p className="text-xs text-center text-muted-foreground mt-6">
              By continuing, you agree to our{" "}
              <a href="#" className="text-primary hover:underline">Terms of Service</a>
              {" "}and{" "}
              <a href="#" className="text-primary hover:underline">Privacy Policy</a>
            </p>
          )}
        </div>

        {/* Login Link */}
        <p className="text-center text-sm text-muted-foreground mt-6">
          Already have an account?{" "}
          <Link to="/login" className="text-primary hover:underline font-medium">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
