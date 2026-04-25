import { useState, useRef } from "react";
import { Link } from "react-router";
import { ArrowLeft, User, Car, Bell, Globe, Palette, Shield, Eye, Plus, Pencil, Trash2, Download } from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";
import { Switch } from "./switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "./tabs";
import { useTheme } from "next-themes";
import { useApp, languages } from "./AppContext";
import { toast } from "sonner";
import { Badge } from "./badge";

type Vehicle = {
  id: string;
  number: string;
  model: string;
  type: string;
  isDefault: boolean;
};

export function SettingsPage() {
  const { theme, setTheme } = useTheme();
  const { language, setLanguage, t, user } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [profileData, setProfileData] = useState({
    fullName: user?.fullName || "Demo User",
    email: user?.email || "demo@parkassist.com",
    phone: user?.phone || "+91 98765 43210",
    city: "pune",
  });

  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);

  const [vehicles, setVehicles] = useState<Vehicle[]>([
    { id: "v1", number: "MH 12 AB 1234", model: "Honda City", type: "Car", isDefault: true },
    { id: "v2", number: "MH 12 CD 5678", model: "Royal Enfield", type: "Bike", isDefault: false },
  ]);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [newVehicle, setNewVehicle] = useState({ number: "", model: "", type: "Car" });

  const [notifications, setNotifications] = useState({
    booking: true, reminder: true, payment: true,
    availability: false, promotions: true,
    sms: true, email: true, push: true,
  });

  const [passwords, setPasswords] = useState({
    current: "", newPass: "", confirm: "",
  });

  const [mapStyle, setMapStyle] = useState<"default" | "satellite">("default");
  const [twoFA, setTwoFA] = useState(false);
  const [biometric, setBiometric] = useState(false);
  const [locationTracking, setLocationTracking] = useState(true);
  const [analytics, setAnalytics] = useState(true);
  const [personalizedAds, setPersonalizedAds] = useState(false);

  // Profile save
  const handleSaveProfile = () => {
    if (!profileData.fullName.trim() || !profileData.email.trim()) {
      toast.error("Name and email are required.");
      return;
    }
    toast.success("Profile saved successfully!");
  };

  // Avatar change
  const handlePhotoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast.error("File size should be under 5MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      setAvatarUrl(reader.result as string);
      toast.success("Photo updated!");
    };
    reader.readAsDataURL(file);
  };

  // Add vehicle
  const handleAddVehicle = () => {
    if (!newVehicle.number.trim() || !newVehicle.model.trim()) {
      toast.error("Please fill in vehicle number and model.");
      return;
    }
    const v: Vehicle = {
      id: `v${Date.now()}`,
      number: newVehicle.number.toUpperCase(),
      model: newVehicle.model,
      type: newVehicle.type,
      isDefault: vehicles.length === 0,
    };
    setVehicles(prev => [...prev, v]);
    setNewVehicle({ number: "", model: "", type: "Car" });
    setShowAddVehicle(false);
    toast.success("Vehicle added successfully!");
  };

  const handleDeleteVehicle = (id: string) => {
    setVehicles(prev => prev.filter(v => v.id !== id));
    toast.success("Vehicle removed.");
  };

  const handleSetDefault = (id: string) => {
    setVehicles(prev => prev.map(v => ({ ...v, isDefault: v.id === id })));
    toast.success("Default vehicle updated!");
  };

  // Password update
  const handleUpdatePassword = () => {
    if (!passwords.current) { toast.error("Current password is required."); return; }
    if (passwords.newPass.length < 8) { toast.error("New password must be at least 8 characters."); return; }
    if (passwords.newPass !== passwords.confirm) { toast.error("Passwords do not match."); return; }
    toast.success("Password updated successfully!");
    setPasswords({ current: "", newPass: "", confirm: "" });
  };

  // Download data
  const handleDownloadData = () => {
    const data = {
      profile: profileData,
      vehicles,
      exportedAt: new Date().toISOString(),
      message: "This is your ParkAssist account data.",
    };
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "parkassist-my-data.json";
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    toast.success("Your data has been downloaded!");
  };

  // Delete account
  const handleDeleteAccount = () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your account? This action cannot be undone."
    );
    if (confirmed) {
      toast.error("Account deletion request submitted. You will receive a confirmation email.");
    }
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-4">
          <Link to="/dashboard">
            <Button variant="ghost" size="icon">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <h1 className="text-xl font-semibold">{t("settings")}</h1>
        </div>
      </header>

      {/* Content */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:grid-cols-7 h-auto">
            {[
              { value: "profile", label: t("profile") },
              { value: "vehicles", label: t("vehicles") },
              { value: "notifications", label: t("notifications") },
              { value: "language", label: t("language") },
              { value: "appearance", label: t("appearance") },
              { value: "security", label: t("security") },
              { value: "privacy", label: t("privacy") },
            ].map(tab => (
              <TabsTrigger key={tab.value} value={tab.value} className="text-xs sm:text-sm">
                {tab.label}
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Profile Tab */}
          <TabsContent value="profile" className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center gap-4 mb-6">
                <div
                  className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center overflow-hidden cursor-pointer hover:ring-2 ring-primary transition-all"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
                  ) : (
                    <User className="w-10 h-10 text-primary" />
                  )}
                </div>
                <div className="space-y-2">
                  <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                    Change Photo
                  </Button>
                  {avatarUrl && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="text-destructive"
                      onClick={() => { setAvatarUrl(null); toast.success("Photo removed."); }}
                    >
                      Remove
                    </Button>
                  )}
                  <p className="text-xs text-muted-foreground">JPG, PNG up to 5MB</p>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handlePhotoChange}
                  />
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="fullName">Full Name</Label>
                    <Input
                      id="fullName"
                      value={profileData.fullName}
                      onChange={e => setProfileData(p => ({ ...p, fullName: e.target.value }))}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">{t("emailLabel")}</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profileData.email}
                      onChange={e => setProfileData(p => ({ ...p, email: e.target.value }))}
                      className="mt-2"
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="phone">Phone Number</Label>
                    <Input
                      id="phone"
                      value={profileData.phone}
                      onChange={e => setProfileData(p => ({ ...p, phone: e.target.value }))}
                      className="mt-2"
                    />
                  </div>
                  <div>
                    <Label htmlFor="city">Preferred City</Label>
                    <select
                      id="city"
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-2 focus:outline-none focus:ring-2 focus:ring-primary"
                      value={profileData.city}
                      onChange={e => setProfileData(p => ({ ...p, city: e.target.value }))}
                    >
                      <option value="pune">Pune</option>
                      <option value="mumbai">Mumbai</option>
                      <option value="delhi">Delhi</option>
                      <option value="bangalore">Bangalore</option>
                      <option value="hyderabad">Hyderabad</option>
                      <option value="chennai">Chennai</option>
                    </select>
                  </div>
                </div>

                <Button onClick={handleSaveProfile}>{t("saveChanges")}</Button>
              </div>
            </div>
          </TabsContent>

          {/* Vehicles Tab */}
          <TabsContent value="vehicles" className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="font-semibold">My Vehicles</h3>
                <Button size="sm" onClick={() => setShowAddVehicle(!showAddVehicle)}>
                  <Plus className="w-4 h-4 mr-1" />
                  Add Vehicle
                </Button>
              </div>

              {showAddVehicle && (
                <div className="mb-6 p-4 border border-primary/30 bg-primary/5 rounded-lg space-y-3">
                  <h4 className="font-medium text-sm">Add New Vehicle</h4>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label className="text-xs">Vehicle Number</Label>
                      <Input
                        placeholder="MH 12 AB 1234"
                        value={newVehicle.number}
                        onChange={e => setNewVehicle(v => ({ ...v, number: e.target.value.toUpperCase() }))}
                        className="mt-1"
                      />
                    </div>
                    <div>
                      <Label className="text-xs">Model</Label>
                      <Input
                        placeholder="e.g. Honda City"
                        value={newVehicle.model}
                        onChange={e => setNewVehicle(v => ({ ...v, model: e.target.value }))}
                        className="mt-1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label className="text-xs">Type</Label>
                    <select
                      value={newVehicle.type}
                      onChange={e => setNewVehicle(v => ({ ...v, type: e.target.value }))}
                      className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-1"
                    >
                      <option>Car</option>
                      <option>Bike</option>
                      <option>SUV</option>
                      <option>Truck</option>
                    </select>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" onClick={handleAddVehicle}>Save Vehicle</Button>
                    <Button size="sm" variant="outline" onClick={() => setShowAddVehicle(false)}>Cancel</Button>
                  </div>
                </div>
              )}

              <div className="space-y-4">
                {vehicles.map((v) => (
                  <div key={v.id} className="border border-border rounded-lg p-4 flex items-center justify-between">
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                        <Car className="w-6 h-6 text-primary" />
                      </div>
                      <div>
                        <div className="font-medium font-mono">{v.number}</div>
                        <div className="text-sm text-muted-foreground">{v.model} • {v.type}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {v.isDefault ? (
                        <Badge variant="secondary" className="text-xs">Default</Badge>
                      ) : (
                        <Button variant="ghost" size="sm" className="text-xs" onClick={() => handleSetDefault(v.id)}>
                          Set Default
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-destructive hover:text-destructive"
                        onClick={() => handleDeleteVehicle(v.id)}
                        disabled={v.isDefault}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                ))}
                {vehicles.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <Car className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No vehicles added yet</p>
                  </div>
                )}
              </div>
            </div>
          </TabsContent>

          {/* Notifications Tab */}
          <TabsContent value="notifications" className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="font-semibold mb-6">Notification Preferences</h3>
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-medium mb-4">Booking Notifications</h4>
                  <div className="space-y-4">
                    {[
                      { key: "booking", title: "Booking Confirmed", desc: "When your parking is confirmed" },
                      { key: "reminder", title: "Booking Reminder", desc: "1 hour before your parking time" },
                      { key: "payment", title: "Payment Receipt", desc: "After successful payment" },
                      { key: "availability", title: "Spot Availability Alerts", desc: "When spots open in saved locations" },
                      { key: "promotions", title: "Promotions", desc: "Special offers and discounts" },
                    ].map(item => (
                      <div key={item.key} className="flex items-center justify-between">
                        <div>
                          <div className="font-medium">{item.title}</div>
                          <div className="text-sm text-muted-foreground">{item.desc}</div>
                        </div>
                        <Switch
                          checked={notifications[item.key as keyof typeof notifications]}
                          onCheckedChange={(checked) => setNotifications(n => ({ ...n, [item.key]: checked }))}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t border-border pt-6">
                  <h4 className="text-sm font-medium mb-4">Notification Channels</h4>
                  <div className="space-y-4">
                    {[
                      { key: "sms", label: "SMS" },
                      { key: "email", label: "Email" },
                      { key: "push", label: "Push Notifications" },
                    ].map(item => (
                      <div key={item.key} className="flex items-center justify-between">
                        <div className="font-medium">{item.label}</div>
                        <Switch
                          checked={notifications[item.key as keyof typeof notifications]}
                          onCheckedChange={(checked) => setNotifications(n => ({ ...n, [item.key]: checked }))}
                        />
                      </div>
                    ))}
                  </div>
                </div>

                <Button onClick={() => toast.success("Notification preferences saved!")}>{t("saveChanges")}</Button>
              </div>
            </div>
          </TabsContent>

          {/* Language Tab */}
          <TabsContent value="language" className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="font-semibold mb-2">{t("chooseLanguage")}</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Select your preferred language for the app interface
              </p>

              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {languages.map((lang) => (
                  <button
                    key={lang.code}
                    onClick={() => {
                      setLanguage(lang);
                      toast.success(`Language changed to ${lang.name} (${lang.nativeName})`);
                    }}
                    className={`p-4 border-2 rounded-lg transition-all text-left ${
                      language.code === lang.code
                        ? "border-primary bg-primary/5"
                        : "border-border hover:border-primary/50 hover:bg-accent/5"
                    }`}
                  >
                    <div className="font-medium mb-1">{lang.nativeName}</div>
                    <div className="text-xs text-muted-foreground">{lang.name}</div>
                    {lang.dir === "rtl" && (
                      <div className="text-xs text-muted-foreground mt-1">RTL</div>
                    )}
                    {language.code === lang.code && (
                      <div className="text-primary text-sm mt-2 font-medium">✓ Selected</div>
                    )}
                  </button>
                ))}
              </div>

              <div className="mt-6 p-4 bg-muted rounded-lg">
                <div className="text-sm font-medium mb-1">Preview</div>
                <div className="text-sm text-muted-foreground">
                  Current: <strong>{language.nativeName}</strong> ({language.name})
                </div>
                <div className="text-sm mt-1 text-primary font-medium">
                  "{t("bookNow")}" · "{t("findParking")}" · "{t("dashboard")}"
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Appearance Tab */}
          <TabsContent value="appearance" className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="font-semibold mb-6">Theme Preference</h3>

              <div className="grid grid-cols-3 gap-4 mb-8">
                {[
                  { value: "light", label: "☀️ Light", preview: "bg-gradient-to-b from-white to-gray-100" },
                  { value: "dark", label: "🌙 Dark", preview: "bg-gradient-to-b from-gray-900 to-gray-800" },
                  { value: "system", label: "💻 System", preview: "bg-gradient-to-r from-white via-gray-500 to-gray-900" },
                ].map(opt => (
                  <button
                    key={opt.value}
                    onClick={() => { setTheme(opt.value); toast.success(`Theme: ${opt.label}`); }}
                    className={`p-4 border-2 rounded-lg transition-all ${theme === opt.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                  >
                    <div className={`w-full h-24 ${opt.preview} rounded mb-3 border border-border`} />
                    <div className="font-medium">{opt.label}</div>
                    {theme === opt.value && <div className="text-primary text-sm mt-1">✓ Active</div>}
                  </button>
                ))}
              </div>

              <div className="border-t border-border pt-6">
                <h4 className="text-sm font-medium mb-4">Map Style</h4>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { value: "default", label: "Default", desc: "Standard street map" },
                    { value: "satellite", label: "Satellite", desc: "Aerial view" },
                  ].map(opt => (
                    <button
                      key={opt.value}
                      onClick={() => { setMapStyle(opt.value as any); toast.success(`Map style: ${opt.label}`); }}
                      className={`p-3 border-2 rounded-lg transition-all ${mapStyle === opt.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/50"}`}
                    >
                      <div className="font-medium">{opt.label}</div>
                      <div className="text-xs text-muted-foreground">{opt.desc}</div>
                      {mapStyle === opt.value && <div className="text-primary text-xs mt-1">✓ Selected</div>}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Security Tab */}
          <TabsContent value="security" className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="font-semibold mb-6">{t("security")}</h3>

              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-medium mb-4">Change Password</h4>
                  <div className="space-y-4 max-w-md">
                    <div>
                      <Label htmlFor="currentPassword">Current Password</Label>
                      <Input
                        id="currentPassword"
                        type="password"
                        className="mt-2"
                        value={passwords.current}
                        onChange={e => setPasswords(p => ({ ...p, current: e.target.value }))}
                        placeholder="••••••••"
                      />
                    </div>
                    <div>
                      <Label htmlFor="newPassword">New Password</Label>
                      <Input
                        id="newPassword"
                        type="password"
                        className="mt-2"
                        value={passwords.newPass}
                        onChange={e => setPasswords(p => ({ ...p, newPass: e.target.value }))}
                        placeholder="••••••••"
                      />
                      {passwords.newPass && (
                        <div className="flex gap-1 mt-2">
                          <div className={`h-1 flex-1 rounded ${passwords.newPass.length >= 6 ? "bg-green-500" : "bg-muted"}`} />
                          <div className={`h-1 flex-1 rounded ${passwords.newPass.length >= 8 ? "bg-green-500" : "bg-muted"}`} />
                          <div className={`h-1 flex-1 rounded ${passwords.newPass.length >= 10 && /[A-Z]/.test(passwords.newPass) ? "bg-green-500" : "bg-muted"}`} />
                          <div className={`h-1 flex-1 rounded ${passwords.newPass.length >= 12 && /[0-9]/.test(passwords.newPass) ? "bg-green-500" : "bg-muted"}`} />
                        </div>
                      )}
                    </div>
                    <div>
                      <Label htmlFor="confirmNewPassword">Confirm New Password</Label>
                      <Input
                        id="confirmNewPassword"
                        type="password"
                        className="mt-2"
                        value={passwords.confirm}
                        onChange={e => setPasswords(p => ({ ...p, confirm: e.target.value }))}
                        placeholder="••••••••"
                      />
                      {passwords.confirm && passwords.newPass !== passwords.confirm && (
                        <p className="text-xs text-destructive mt-1">Passwords do not match</p>
                      )}
                    </div>
                    <Button onClick={handleUpdatePassword}>Update Password</Button>
                  </div>
                </div>

                <div className="border-t border-border pt-6 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Two-Factor Authentication</div>
                      <div className="text-sm text-muted-foreground">Add an extra layer of security</div>
                    </div>
                    <Switch
                      checked={twoFA}
                      onCheckedChange={(val) => {
                        setTwoFA(val);
                        toast.success(val ? "2FA enabled!" : "2FA disabled.");
                      }}
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">Biometric Login</div>
                      <div className="text-sm text-muted-foreground">Use fingerprint or face ID</div>
                    </div>
                    <Switch
                      checked={biometric}
                      onCheckedChange={(val) => {
                        setBiometric(val);
                        toast.success(val ? "Biometric enabled!" : "Biometric disabled.");
                      }}
                    />
                  </div>
                </div>

                <div className="border-t border-border pt-6">
                  <h4 className="text-sm font-medium mb-4">Active Sessions</h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                      <div>
                        <div className="font-medium">Chrome on Windows</div>
                        <div className="text-sm text-muted-foreground">Pune, India • Active now</div>
                      </div>
                      <Badge variant="secondary" className="text-xs text-green-600 bg-green-100 dark:bg-green-900/30">Current</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border border-border rounded-lg">
                      <div>
                        <div className="font-medium">Safari on iPhone</div>
                        <div className="text-sm text-muted-foreground">Pune, India • 2h ago</div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => toast.success("Session logged out.")}
                      >
                        Logout
                      </Button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Privacy Tab */}
          <TabsContent value="privacy" className="space-y-6">
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="font-semibold mb-6">{t("privacy")}</h3>

              <div className="space-y-6">
                {[
                  { label: "Location Tracking", desc: "Allow app to access your location", state: locationTracking, setState: setLocationTracking },
                  { label: "Usage Analytics", desc: "Help improve the app", state: analytics, setState: setAnalytics },
                  { label: "Personalized Ads", desc: "Show relevant offers", state: personalizedAds, setState: setPersonalizedAds },
                ].map(item => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div>
                      <div className="font-medium">{item.label}</div>
                      <div className="text-sm text-muted-foreground">{item.desc}</div>
                    </div>
                    <Switch
                      checked={item.state}
                      onCheckedChange={(val) => {
                        item.setState(val);
                        toast.success(`${item.label}: ${val ? "Enabled" : "Disabled"}`);
                      }}
                    />
                  </div>
                ))}

                <div className="border-t border-border pt-6">
                  <h4 className="text-sm font-medium mb-4">Data Management</h4>
                  <div className="space-y-3">
                    <Button
                      variant="outline"
                      className="w-full justify-start gap-2"
                      onClick={handleDownloadData}
                    >
                      <Download className="w-4 h-4" />
                      Download My Data
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-destructive hover:text-destructive gap-2"
                      onClick={handleDeleteAccount}
                    >
                      <Trash2 className="w-4 h-4" />
                      Delete My Account
                    </Button>
                  </div>
                </div>

                <div className="border-t border-border pt-6">
                  <div className="text-sm text-muted-foreground">
                    <p>By using ParkAssist, you agree to our{" "}
                      <a href="#" className="text-primary hover:underline">Privacy Policy</a>
                      {" "}and{" "}
                      <a href="#" className="text-primary hover:underline">Terms of Service</a>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}