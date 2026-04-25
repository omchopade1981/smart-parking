import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "react-router";
import {
  Home, Search, Calendar, CreditCard, Settings, HelpCircle,
  Menu, Bell, Sun, Moon, Globe, MapPin, Star, Filter,
  Clock, TrendingUp, Award, Zap, LogOut, User, X,
  CheckCircle2, AlertCircle, Info, ChevronRight, Navigation
} from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { Badge } from "./badge";
import { useTheme } from "next-themes";
import { ParkingMap } from "./ParkingMap";
import { mockParkingLots, mockBookings, generateHeatmapData, PUNE_SWARGATE_CENTER } from "./mockData";
import { useApp, languages } from "./AppContext";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "./dropdown-menu";
import { Sheet, SheetContent, SheetTrigger } from "./sheet";
import { Switch } from "./switch";
import { toast } from "sonner";
import { supabase } from "./supabaseClient";

const NOTIFICATIONS = [
  { id: 1, type: "success", icon: <CheckCircle2 className="w-4 h-4 text-green-500" />, title: "Booking Confirmed", body: "PK-2026-001890 – Fatima Nagar Metro Parking", time: "2m ago", read: false },
  { id: 2, type: "info", icon: <Info className="w-4 h-4 text-blue-500" />, title: "Reminder", body: "Your parking at Swargate starts in 1 hour", time: "58m ago", read: false },
  { id: 3, type: "warn", icon: <AlertCircle className="w-4 h-4 text-yellow-500" />, title: "Low Availability", body: "Market Yard Parking – only 12 spots left!", time: "2h ago", read: true },
  { id: 4, type: "info", icon: <Zap className="w-4 h-4 text-purple-500" />, title: "Loyalty Bonus", body: "You earned 50 loyalty points!", time: "1d ago", read: true },
];

export function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [selectedSort, setSelectedSort] = useState("distance");
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSection, setActiveSection] = useState<"parking" | "bookings" | "payments">("parking");
  const [notifOpen, setNotifOpen] = useState(false);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);
  const { theme, setTheme } = useTheme();
  const { user, setUser, isAuthenticated, t, language, setLanguage } = useApp();
  const navigate = useNavigate();
  const parkingRef = useRef<HTMLDivElement>(null);
  const bookingsRef = useRef<HTMLDivElement>(null);

  const [heatmapData] = useState(() => generateHeatmapData(PUNE_SWARGATE_CENTER, 80));
  const [mapCenter, setMapCenter] = useState<[number, number]>(PUNE_SWARGATE_CENTER);

  const handleLogout = async () => {
    await supabase.auth.signOut();
    toast.success("Logged out successfully.");
    navigate("/");
  };

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAllRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  // Search + Sort
  const filteredLots = mockParkingLots.filter(lot =>
    lot.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lot.address.toLowerCase().includes(searchQuery.toLowerCase()) ||
    lot.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const sortedLots = [...filteredLots].sort((a, b) => {
    if (selectedSort === "distance") return (a.distance || 0) - (b.distance || 0);
    if (selectedSort === "price") return a.pricePerHour - b.pricePerHour;
    if (selectedSort === "rating") return b.rating - a.rating;
    return 0;
  });

  const stats = [
    {
      label: t("activeBooking"),
      value: mockBookings.filter(b => b.status === "CONFIRMED").length > 0 ? "1 Active" : "None",
      icon: <Calendar className="w-5 h-5 text-secondary" />,
      color: "bg-secondary/10",
      action: () => { setActiveSection("bookings"); bookingsRef.current?.scrollIntoView({ behavior: "smooth" }); },
    },
    {
      label: t("totalBookings"),
      value: mockBookings.length.toString(),
      icon: <TrendingUp className="w-5 h-5 text-primary" />,
      color: "bg-primary/10",
      action: () => { setActiveSection("bookings"); bookingsRef.current?.scrollIntoView({ behavior: "smooth" }); },
    },
    {
      label: t("moneySaved"),
      value: "₹1,240",
      icon: <Award className="w-5 h-5 text-accent" />,
      color: "bg-accent/10",
      action: () => { setActiveSection("payments"); toast.info("Payment history coming soon!"); },
    },
    {
      label: t("loyaltyPoints"),
      value: "450",
      icon: <Zap className="w-5 h-5 text-primary" />,
      color: "bg-primary/10",
      action: () => toast.info("450 loyalty points • Next reward at 500!"),
    },
  ];

  const handleUseLocation = () => {
    if (!navigator.geolocation) {
      toast.error("Geolocation not supported by your browser.");
      return;
    }
    toast.loading("Getting your location...", { id: "location" });
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        setMapCenter([latitude, longitude]);
        toast.success("Map updated to your location!", { id: "location" });
      },
      () => {
        // Fallback to Swargate
        setMapCenter(PUNE_SWARGATE_CENTER);
        toast.error("Could not get location. Showing Swargate, Pune.", { id: "location" });
      }
    );
  };

  const navItems = [
    { icon: <Home className="w-5 h-5" />, label: t("dashboard"), action: () => window.scrollTo({ top: 0, behavior: "smooth" }) },
    { icon: <Search className="w-5 h-5" />, label: t("findParking"), action: () => parkingRef.current?.scrollIntoView({ behavior: "smooth" }) },
    { icon: <Calendar className="w-5 h-5" />, label: t("myBookings"), action: () => bookingsRef.current?.scrollIntoView({ behavior: "smooth" }) },
    { icon: <CreditCard className="w-5 h-5" />, label: t("payments"), action: () => toast.info("Payments feature coming soon!") },
  ];

  return (
    <div className="min-h-screen bg-background flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 border-r border-border bg-card">
        <div className="p-6 border-b border-border">
          <Link to="/" className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
              <span className="text-white text-xl font-bold">P</span>
            </div>
            <span className="text-xl font-semibold">ParkAssist</span>
          </Link>
        </div>

        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
              <User className="w-6 h-6 text-primary" />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-medium truncate">{user?.fullName || "Guest"}</div>
              <Badge variant="secondary" className="text-xs">Driver</Badge>
            </div>
          </div>
        </div>

        <nav className="flex-1 p-4 space-y-1">
          {navItems.map((item) => (
            <button
              key={item.label}
              onClick={item.action}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              {item.icon}
              <span>{item.label}</span>
            </button>
          ))}
          <Link to="/settings">
            <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors hover:bg-accent hover:text-accent-foreground">
              <Settings className="w-5 h-5" />
              <span>{t("settings")}</span>
            </button>
          </Link>
          <button
            onClick={() => toast.info("Help center: support@parkassist.in | +91 1800-PARK-ASSIST")}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors hover:bg-accent hover:text-accent-foreground"
          >
            <HelpCircle className="w-5 h-5" />
            <span>{t("help")}</span>
          </button>
        </nav>

        {/* Pune Location Badge */}
        <div className="px-4 py-2">
          <button
            onClick={handleUseLocation}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg bg-primary/5 hover:bg-primary/10 text-primary text-sm transition-colors"
          >
            <Navigation className="w-4 h-4" />
            <span>Swargate, Pune</span>
          </button>
        </div>

        <div className="p-4 border-t border-border">
          <Button variant="outline" className="w-full justify-start" onClick={handleLogout}>
            <LogOut className="w-5 h-5 mr-2" />
            {t("logout")}
          </Button>
        </div>
      </aside>

      {/* Mobile Sidebar */}
      <Sheet open={sidebarOpen} onOpenChange={setSidebarOpen}>
        <SheetTrigger asChild>
          <Button variant="ghost" size="icon" className="lg:hidden fixed top-3 left-4 z-50">
            <Menu className="w-6 h-6" />
          </Button>
        </SheetTrigger>
        <SheetContent side="left" className="w-64 p-0">
          <div className="p-6 border-b border-border">
            <Link to="/" className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-full bg-primary flex items-center justify-center">
                <span className="text-white text-xl font-bold">P</span>
              </div>
              <span className="text-xl font-semibold">ParkAssist</span>
            </Link>
          </div>

          <div className="p-4 border-b border-border">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <User className="w-6 h-6 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium truncate">{user?.fullName || "Guest"}</div>
                <Badge variant="secondary" className="text-xs">Driver</Badge>
              </div>
            </div>
          </div>

          <nav className="p-4 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.label}
                onClick={() => { item.action(); setSidebarOpen(false); }}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors hover:bg-accent hover:text-accent-foreground"
              >
                {item.icon}
                <span>{item.label}</span>
              </button>
            ))}
            <Link to="/settings" onClick={() => setSidebarOpen(false)}>
              <button className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors hover:bg-accent hover:text-accent-foreground">
                <Settings className="w-5 h-5" />
                <span>{t("settings")}</span>
              </button>
            </Link>
            <button
              onClick={() => { toast.info("Help: support@parkassist.in"); setSidebarOpen(false); }}
              className="w-full flex items-center gap-3 px-3 py-2 rounded-lg transition-colors hover:bg-accent hover:text-accent-foreground"
            >
              <HelpCircle className="w-5 h-5" />
              <span>{t("help")}</span>
            </button>
          </nav>

          <div className="p-4 border-t border-border">
            <Button variant="outline" className="w-full justify-start" onClick={handleLogout}>
              <LogOut className="w-5 h-5 mr-2" />
              {t("logout")}
            </Button>
          </div>
        </SheetContent>
      </Sheet>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="border-b border-border bg-card px-4 lg:px-6 h-16 flex items-center gap-4">
          <div className="flex-1 pl-10 lg:pl-0">
            <div className="relative max-w-md">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder={t("searchPlaceholder")}
                className="pl-10"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (e.target.value) parkingRef.current?.scrollIntoView({ behavior: "smooth" });
                }}
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <div className="relative">
              <Button
                variant="ghost"
                size="icon"
                className="relative"
                onClick={() => setNotifOpen(!notifOpen)}
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-destructive rounded-full text-[10px] text-white flex items-center justify-center">
                    {unreadCount}
                  </span>
                )}
              </Button>

              {notifOpen && (
                <div className="absolute right-0 top-12 w-80 bg-card border border-border rounded-xl shadow-xl z-50 overflow-hidden">
                  <div className="flex items-center justify-between p-4 border-b border-border">
                    <span className="font-semibold">Notifications</span>
                    <div className="flex items-center gap-2">
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-xs text-primary hover:underline">
                          Mark all read
                        </button>
                      )}
                      <button onClick={() => setNotifOpen(false)}>
                        <X className="w-4 h-4 text-muted-foreground" />
                      </button>
                    </div>
                  </div>
                  <div className="divide-y divide-border max-h-72 overflow-y-auto">
                    {notifications.map(n => (
                      <div
                        key={n.id}
                        className={`flex items-start gap-3 p-4 cursor-pointer hover:bg-accent/5 transition-colors ${!n.read ? "bg-primary/5" : ""}`}
                        onClick={() => setNotifications(prev => prev.map(x => x.id === n.id ? { ...x, read: true } : x))}
                      >
                        <div className="mt-0.5">{n.icon}</div>
                        <div className="flex-1 min-w-0">
                          <div className={`text-sm font-medium ${!n.read ? "text-foreground" : "text-muted-foreground"}`}>{n.title}</div>
                          <div className="text-xs text-muted-foreground truncate">{n.body}</div>
                          <div className="text-xs text-muted-foreground mt-1">{n.time}</div>
                        </div>
                        {!n.read && <div className="w-2 h-2 rounded-full bg-primary mt-1.5 flex-shrink-0" />}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Language Switcher */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                  <Globe className="w-5 h-5" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52 max-h-80 overflow-y-auto">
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
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-auto" onClick={() => notifOpen && setNotifOpen(false)}>
          <div className="p-4 lg:p-6 space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {stats.map((stat, index) => (
                <button
                  key={index}
                  onClick={stat.action}
                  className="bg-card border border-border rounded-lg p-4 text-left hover:shadow-md hover:border-primary/30 transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center`}>
                      {stat.icon}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-xs text-muted-foreground">{stat.label}</div>
                      <div className="font-semibold">{stat.value}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
                  </div>
                </button>
              ))}
            </div>

            {/* Map Section */}
            <div className="bg-card border border-border rounded-lg overflow-hidden">
              <div className="p-4 border-b border-border flex items-center justify-between flex-wrap gap-3">
                <div className="flex items-center gap-2">
                  <h2 className="font-semibold">{t("nearbyParking")}</h2>
                  <Badge variant="outline" className="text-xs flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> Swargate, Pune
                  </Badge>
                </div>
                <div className="flex items-center gap-3">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleUseLocation}
                    className="flex items-center gap-1 text-xs"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    {t("useMyLocation")}
                  </Button>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={showHeatmap}
                      onCheckedChange={setShowHeatmap}
                    />
                    <span className="text-sm">{t("heatmapView")}</span>
                  </div>
                </div>
              </div>
              <div className="h-[400px] lg:h-[500px]">
                <ParkingMap
                  lots={mockParkingLots}
                  center={mapCenter}
                  zoom={14}
                  onLotSelect={(lot) => navigate(`/book/${lot.id}`)}
                  showHeatmap={showHeatmap}
                  heatmapData={heatmapData}
                  isDark={theme === "dark"}
                />
              </div>
            </div>

            {/* Parking Lots List */}
            <div ref={parkingRef} className="bg-card border border-border rounded-lg">
              <div className="p-4 border-b border-border flex items-center justify-between flex-wrap gap-4">
                <h2 className="font-semibold">{t("availableParking")}</h2>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-muted-foreground" />
                  <select
                    value={selectedSort}
                    onChange={(e) => setSelectedSort(e.target.value)}
                    className="text-sm border border-border rounded-md px-3 py-1.5 bg-background focus:outline-none focus:ring-2 focus:ring-primary"
                  >
                    <option value="distance">{t("sortByDistance")}</option>
                    <option value="price">{t("sortByPrice")}</option>
                    <option value="rating">{t("sortByRating")}</option>
                  </select>
                </div>
              </div>

              {sortedLots.length === 0 ? (
                <div className="p-12 text-center text-muted-foreground">
                  <Search className="w-12 h-12 mx-auto mb-3 opacity-30" />
                  <p>{t("noResults")}</p>
                </div>
              ) : (
                <div className="divide-y divide-border">
                  {sortedLots.map((lot) => (
                    <div key={lot.id} className="p-4 hover:bg-accent/5 transition-colors">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold mb-1">{lot.name}</h3>
                          <p className="text-sm text-muted-foreground mb-2">{lot.address}</p>
                          <div className="flex flex-wrap items-center gap-3 text-sm">
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4 text-muted-foreground" />
                              <span>{lot.distance} {t("kmAway")}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Star className="w-4 h-4 text-accent fill-accent" />
                              <span>{lot.rating}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Clock className="w-4 h-4 text-muted-foreground" />
                              <span>{lot.openTime} – {lot.closeTime}</span>
                            </div>
                          </div>
                          <div className="flex flex-wrap gap-2 mt-2">
                            {lot.amenities.slice(0, 3).map((amenity) => (
                              <Badge key={amenity} variant="secondary" className="text-xs">
                                {amenity.replace("_", " ")}
                              </Badge>
                            ))}
                          </div>
                        </div>
                        <div className="text-right flex-shrink-0">
                          <div className={`text-lg font-semibold mb-1 ${lot.availableSlots > lot.totalSlots * 0.5 ? "text-secondary" :
                              lot.availableSlots > lot.totalSlots * 0.2 ? "text-accent" : "text-destructive"
                            }`}>
                            {lot.availableSlots}/{lot.totalSlots}
                          </div>
                          <div className="text-sm text-muted-foreground mb-2">{t("available")}</div>
                          <div className="font-semibold mb-2">₹{lot.pricePerHour}{t("perHour")}</div>
                          <Link to={`/book/${lot.id}`}>
                            <Button size="sm" className="w-full">{t("bookNow")}</Button>
                          </Link>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Recent Bookings */}
            <div ref={bookingsRef} className="bg-card border border-border rounded-lg">
              <div className="p-4 border-b border-border flex items-center justify-between">
                <h2 className="font-semibold">{t("recentBookings")}</h2>
                <Button
                  variant="ghost"
                  size="sm"
                  className="text-xs text-primary"
                  onClick={() => toast.info("Full booking history coming soon!")}
                >
                  {t("viewAll")}
                </Button>
              </div>
              <div className="divide-y divide-border">
                {mockBookings.map((booking) => (
                  <div key={booking.id} className="p-4 flex items-center justify-between hover:bg-accent/5 transition-colors">
                    <div>
                      <div className="font-medium mb-1">{booking.lotName}</div>
                      <div className="text-sm text-muted-foreground">
                        {new Date(booking.startTime).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })} • {booking.bookingRef}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-semibold mb-1">₹{booking.amount}</div>
                      <Badge variant={
                        booking.status === "COMPLETED" ? "secondary" :
                          booking.status === "CONFIRMED" ? "default" : "outline"
                      }>
                        {booking.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
