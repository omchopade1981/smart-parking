import { useState } from "react";
import { Link, useNavigate } from "react-router";
import { Search, MapPin, Calendar, Clock, Star, Shield, ShieldCheck, Car, Menu, X, Sun, Moon, Globe } from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { useTheme } from "next-themes";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { useApp, languages } from "./AppContext";
import { toast } from "sonner";
import { ParkingMap } from "./ParkingMap";
import { mockParkingLots } from "./mockData";

export function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchLocation, setSearchLocation] = useState("");
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t, setUserLocation } = useApp();
  const navigate = useNavigate();

  const handleUseMyLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation is not supported by your browser.");
      return;
    }
    toast.loading("Getting your location...", { id: "geo" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setUserLocation({ lat: latitude, lng: longitude, label: "Your Location" });
        toast.success("Location detected! Redirecting to map...", { id: "geo" });
        setTimeout(() => navigate("/dashboard"), 800);
      },
      () => {
        toast.error("Could not get location. Please allow location access.", { id: "geo" });
      }
    );
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchLocation.trim()) {
      toast.success(`Searching parking near "${searchLocation}"...`);
    }
    navigate("/dashboard");
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-blue-50 to-white dark:from-[#0F172A] dark:to-[#1E293B]">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-white/80 dark:bg-[#1E293B]/80 backdrop-blur-md border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                <span className="text-white text-xl font-bold">P</span>
              </div>
              <span className="text-xl font-semibold">ParkAssist</span>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden md:flex items-center gap-8">
              <Link to="/" className="hover:text-primary transition-colors">Home</Link>
              <Link to="/dashboard" className="hover:text-primary transition-colors">{t("findParking")}</Link>
              <a href="#how-it-works" className="hover:text-primary transition-colors">How It Works</a>
              <a href="#contact" className="hover:text-primary transition-colors">Contact</a>
            </nav>

            {/* Right Side Actions */}
            <div className="hidden md:flex items-center gap-3">
              {/* Language Switcher */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon">
                    <Globe className="w-5 h-5" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-52 max-h-72 overflow-y-auto">
                  {languages.map((lang) => (
                    <DropdownMenuItem
                      key={lang.code}
                      onClick={() => {
                        setLanguage(lang);
                        toast.success(`Language changed to ${lang.name}`);
                      }}
                      className={`flex items-center justify-between ${language.code === lang.code ? "bg-primary/10 text-primary" : ""}`}
                    >
                      <span>{lang.nativeName}</span>
                      <span className="text-xs text-muted-foreground ml-2">{lang.name}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Dark Mode Toggle */}
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              >
                <Sun className="w-5 h-5 rotate-0 scale-100 transition-all dark:-rotate-90 dark:scale-0" />
                <Moon className="absolute w-5 h-5 rotate-90 scale-0 transition-all dark:rotate-0 dark:scale-100" />
              </Button>

              <div className="flex items-center gap-2 border-l border-border pl-3">
                <Link to="/operator/login">
                  <Button variant="ghost" size="sm" className="gap-1.5 text-muted-foreground hover:text-primary">
                    <ShieldCheck className="w-4 h-4" />
                    Operator
                  </Button>
                </Link>
                <Link to="/login">
                  <Button variant="outline" className="min-w-[80px]">Login</Button>
                </Link>
                <Link to="/signup">
                  <Button className="min-w-[90px]">Sign Up</Button>
                </Link>
              </div>
            </div>

            {/* Mobile Menu Button */}
            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-border">
            <div className="px-4 py-4 space-y-3">
              <Link to="/" className="block py-2 hover:text-primary transition-colors" onClick={() => setMobileMenuOpen(false)}>Home</Link>
              <Link to="/dashboard" className="block py-2 hover:text-primary transition-colors" onClick={() => setMobileMenuOpen(false)}>{t("findParking")}</Link>
              <a href="#how-it-works" className="block py-2 hover:text-primary transition-colors" onClick={() => setMobileMenuOpen(false)}>How It Works</a>
              <a href="#contact" className="block py-2 hover:text-primary transition-colors" onClick={() => setMobileMenuOpen(false)}>Contact</a>
              <div className="flex gap-2 pt-2 border-t border-border">
                <Link to="/login" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                  <Button variant="outline" className="w-full">Login</Button>
                </Link>
                <Link to="/signup" className="flex-1" onClick={() => setMobileMenuOpen(false)}>
                  <Button className="w-full">Sign Up</Button>
                </Link>
              </div>
              <Link to="/operator/login" className="block" onClick={() => setMobileMenuOpen(false)}>
                <Button variant="ghost" className="w-full justify-start gap-2 text-muted-foreground hover:text-primary">
                  <ShieldCheck className="w-4 h-4" />
                  Operator Login
                </Button>
              </Link>
              {/* Mobile Language */}
              <div className="flex flex-wrap gap-2 pt-2">
                {languages.slice(0, 6).map(lang => (
                  <button
                    key={lang.code}
                    onClick={() => { setLanguage(lang); setMobileMenuOpen(false); toast.success(`Language: ${lang.name}`); }}
                    className={`px-2 py-1 rounded text-xs border ${language.code === lang.code ? "border-primary text-primary bg-primary/5" : "border-border"}`}
                  >
                    {lang.nativeName}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div className="space-y-6">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight">
              {language.code === "en" ? (
                <>Find & Book Parking in <span className="text-primary">Seconds</span></>
              ) : (
                t("findParkingTitle")
              )}
            </h1>
            <p className="text-lg text-muted-foreground">{t("findParkingSubtitle")}</p>

            {/* Search Bar */}
            <form onSubmit={handleSearch} className="bg-white dark:bg-card rounded-2xl shadow-lg p-4 space-y-3">
              <div className="grid md:grid-cols-2 gap-3">
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    placeholder="Enter location (e.g. Swargate)"
                    className="pl-10 h-12"
                    value={searchLocation}
                    onChange={(e) => setSearchLocation(e.target.value)}
                  />
                </div>
                <div className="relative">
                  <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    type="date"
                    className="pl-10 h-12"
                    defaultValue="2026-04-13"
                  />
                </div>
              </div>
              <div className="grid md:grid-cols-2 gap-3">
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input type="time" className="pl-10 h-12" defaultValue="10:00" />
                </div>
                <div className="relative">
                  <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input type="time" className="pl-10 h-12" defaultValue="14:00" />
                </div>
              </div>
              <Button type="submit" className="w-full h-12 text-base">
                <Search className="w-5 h-5 mr-2" />
                {t("findParking")}
              </Button>
              <button
                type="button"
                onClick={handleUseMyLocation}
                className="text-sm text-primary hover:underline flex items-center gap-1 w-full"
              >
                <MapPin className="w-4 h-4" />
                {t("useMyLocation")}
              </button>
            </form>

            {/* Trust Badges */}
            <div className="flex flex-wrap gap-6 pt-4">
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <div className="font-semibold">10,000+</div>
                  <div className="text-sm text-muted-foreground">Parking Spots</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-secondary/10 flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-secondary" />
                </div>
                <div>
                  <div className="font-semibold">50+</div>
                  <div className="text-sm text-muted-foreground">Cities</div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                  <Star className="w-5 h-5 text-accent fill-accent" />
                </div>
                <div>
                  <div className="font-semibold">4.8★</div>
                  <div className="text-sm text-muted-foreground">User Rating</div>
                </div>
              </div>
            </div>
          </div>

          {/* Hero Interactive Map */}
          <div className="relative">
            <div className="aspect-square rounded-2xl overflow-hidden shadow-2xl border border-border">
              <ParkingMap
                lots={mockParkingLots}
                center={[18.5018, 73.8636]}
                zoom={14}
                isDark={theme === "dark"}
              />
            </div>
            {/* Floating label */}
            <div className="absolute bottom-4 left-4 bg-white/90 dark:bg-card/90 backdrop-blur px-4 py-2 rounded-full text-sm font-medium shadow-lg border border-border flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              📍 Swargate, Pune — Live Spots
            </div>
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section id="how-it-works" className="bg-white dark:bg-[#1E293B] py-16 md:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold mb-4">How It Works</h2>
            <p className="text-muted-foreground text-lg">Get started in three simple steps</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              { icon: <Search className="w-8 h-8 text-primary" />, color: "bg-primary/10", num: 1, title: "Search", desc: "Find available parking spots near your destination with real-time availability" },
              { icon: <Shield className="w-8 h-8 text-secondary" />, color: "bg-secondary/10", num: 2, title: "Book & Pay", desc: "Reserve your spot and pay securely online in advance" },
              { icon: <Car className="w-8 h-8 text-accent" />, color: "bg-accent/10", num: 3, title: "Park", desc: "Drive in, scan your QR code, and park hassle-free" },
            ].map(step => (
              <div key={step.num} className="text-center space-y-4">
                <div className="relative inline-flex">
                  <div className={`w-16 h-16 rounded-full ${step.color} flex items-center justify-center`}>
                    {step.icon}
                  </div>
                  <div className="absolute -top-1 -right-1 w-6 h-6 rounded-full bg-primary text-white text-sm flex items-center justify-center font-bold">
                    {step.num}
                  </div>
                </div>
                <h3 className="text-xl font-semibold">{step.title}</h3>
                <p className="text-muted-foreground">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold mb-4">Why Choose ParkAssist?</h2>
          <p className="text-muted-foreground text-lg">Smart parking made simple</p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <div key={index} className="bg-white dark:bg-card rounded-xl p-6 border border-border hover:shadow-lg transition-shadow">
              <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                {feature.icon}
              </div>
              <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
              <p className="text-muted-foreground">{feature.description}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA Section */}
      <section className="bg-primary text-white py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-3xl md:text-4xl font-bold">Ready to Park Smarter?</h2>
          <p className="text-xl text-blue-100">Join thousands of drivers who save time every day</p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup">
              <Button size="lg" variant="secondary" className="w-full sm:w-auto">
                Get Started Free
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button size="lg" variant="outline" className="w-full sm:w-auto bg-transparent border-white text-white hover:bg-white/10">
                Explore Map
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="bg-white dark:bg-[#1E293B] border-t border-border py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                  <span className="text-white font-bold">P</span>
                </div>
                <span className="font-semibold">ParkAssist</span>
              </div>
              <p className="text-sm text-muted-foreground">Smart parking solutions for urban India</p>
              <p className="text-sm text-muted-foreground mt-2">📍 Swargate, Pune 411042</p>
              <p className="text-sm text-muted-foreground">📧 support@parkassist.in</p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><Link to="/dashboard" className="hover:text-primary">Find Parking</Link></li>
                <li><a href="#" className="hover:text-primary">For Operators</a></li>
                <li><a href="#" className="hover:text-primary">Pricing</a></li>
                <li>
                  <Link to="/operator/login" className="hover:text-primary flex items-center gap-1">
                    🔑 Operator Login
                  </Link>
                </li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary">About Us</a></li>
                <li><a href="#contact" className="hover:text-primary">Contact</a></li>
                <li><a href="#" className="hover:text-primary">Careers</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#" className="hover:text-primary">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-primary">Terms of Service</a></li>
              </ul>
              <div className="mt-4">
                <h4 className="font-semibold mb-2 text-xs uppercase tracking-wide text-muted-foreground">Languages</h4>
                <div className="flex flex-wrap gap-1">
                  {languages.slice(0, 6).map(lang => (
                    <button
                      key={lang.code}
                      onClick={() => { setLanguage(lang); toast.success(`Language: ${lang.name}`); }}
                      className={`text-xs px-2 py-0.5 rounded border ${language.code === lang.code ? "border-primary text-primary" : "border-border text-muted-foreground hover:border-primary/50"}`}
                    >
                      {lang.nativeName}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="border-t border-border mt-8 pt-8 text-center text-sm text-muted-foreground">
            © 2026 ParkAssist. All rights reserved. | {t("findParking")} in Swargate, Pune
          </div>
        </div>
      </footer>
    </div>
  );
}

const features = [
  {
    icon: <MapPin className="w-6 h-6 text-primary" />,
    title: "Real-time Availability",
    description: "See live updates of available parking spots in your area",
  },
  {
    icon: <Calendar className="w-6 h-6 text-primary" />,
    title: "Advance Booking",
    description: "Reserve your spot ahead of time and avoid last-minute stress",
  },
  {
    icon: <Shield className="w-6 h-6 text-primary" />,
    title: "Secure Payments",
    description: "Pay safely with UPI, cards, or wallet – all options secured",
  },
  {
    icon: <Car className="w-6 h-6 text-primary" />,
    title: "QR Entry/Exit",
    description: "Quick check-in with QR codes – no waiting at gates",
  },
  {
    icon: <Globe className="w-6 h-6 text-primary" />,
    title: "Multi-Language",
    description: "Available in 12 Indian languages for your convenience",
  },
  {
    icon: <Search className="w-6 h-6 text-primary" />,
    title: "Heatmap Navigation",
    description: "Smart map shows parking demand to help you find spots faster",
  },
];