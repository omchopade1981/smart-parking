import { useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { ArrowLeft, MapPin, Star, Clock, Shield, CheckCircle2, Calendar as CalendarIcon, Car, ExternalLink } from "lucide-react";
import { Button } from "./button";
import { Input } from "./input";
import { Label } from "./label";
import { Calendar } from "./calendar";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { RadioGroup, RadioGroupItem } from "./radio-group";
import { Badge } from "./badge";
import { Progress } from "./progress";
import { mockParkingLots } from "./mockData";
import { format } from "date-fns";
import { toast } from "sonner";
import { QRCodeSVG } from "qrcode.react";
import { useApp } from "./AppContext";

export function BookingPage() {
  const { lotId } = useParams();
  const navigate = useNavigate();
  const { t } = useApp();
  const [step, setStep] = useState(1);

  const lot = mockParkingLots.find(l => l.id === lotId);

  // Step 1
  const [date, setDate] = useState<Date>(new Date());
  const [startTime, setStartTime] = useState("10:00");
  const [duration, setDuration] = useState(4);
  const [vehicleNumber, setVehicleNumber] = useState("MH 12 AB 1234");

  // Step 2
  const [paymentMethod, setPaymentMethod] = useState("upi");
  const [promoCode, setPromoCode] = useState("");
  const [promoApplied, setPromoApplied] = useState(false);

  // Step 3
  const [bookingRef] = useState(`PK-2026-${Math.floor(100000 + Math.random() * 900000)}`);

  if (!lot) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Parking lot not found</h1>
          <Link to="/dashboard"><Button>{t("backToDashboard")}</Button></Link>
        </div>
      </div>
    );
  }

  const totalAmount = lot.pricePerHour * duration;
  const discount = promoApplied && promoCode === "FIRST50" ? 50 : 0;
  const finalAmount = totalAmount - discount;

  const handleApplyPromo = () => {
    if (!promoCode.trim()) {
      toast.error("Please enter a promo code.");
      return;
    }
    if (promoCode.toUpperCase() === "FIRST50") {
      setPromoApplied(true);
      toast.success("🎉 Promo code applied! ₹50 off your booking.");
    } else if (promoCode.toUpperCase() === "PARK20") {
      toast.info("Code PARK20: 20% off – feature coming soon!");
    } else {
      toast.error(`Invalid promo code "${promoCode}". Try FIRST50.`);
    }
  };

  const handlePayment = () => {
    toast.loading("Processing payment...", { id: "payment" });
    setTimeout(() => {
      toast.success("Payment of ₹" + finalAmount + " successful!", { id: "payment" });
      setStep(3);
    }, 1500);
  };

  const handleAddToCalendar = () => {
    // Generate an .ics file download
    const [hours, mins] = startTime.split(":").map(Number);
    const startDate = new Date(date);
    startDate.setHours(hours, mins, 0, 0);
    const endDate = new Date(startDate);
    endDate.setHours(startDate.getHours() + duration);

    const formatICS = (d: Date) =>
      d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

    const icsContent = [
      "BEGIN:VCALENDAR",
      "VERSION:2.0",
      "PRODID:-//ParkAssist//ParkAssist App//EN",
      "BEGIN:VEVENT",
      `UID:${bookingRef}@parkassist.in`,
      `DTSTART:${formatICS(startDate)}`,
      `DTEND:${formatICS(endDate)}`,
      `SUMMARY:ParkAssist – ${lot.name}`,
      `DESCRIPTION:Booking Ref: ${bookingRef}\\nVehicle: ${vehicleNumber}\\nAmount: ₹${finalAmount}`,
      `LOCATION:${lot.address}, Pune`,
      "STATUS:CONFIRMED",
      "END:VEVENT",
      "END:VCALENDAR",
    ].join("\r\n");

    const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `ParkAssist-${bookingRef}.ics`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Calendar event downloaded!");
  };

  const handleGetDirections = () => {
    const query = encodeURIComponent(`${lot.name}, ${lot.address}, Pune`);
    const googleMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${query}&travelmode=driving`;
    window.open(googleMapsUrl, "_blank", "noopener,noreferrer");
    toast.success("Opening Google Maps for directions...");
  };

  const progress = (step / 3) * 100;

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center gap-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => step > 1 ? setStep(step - 1) : navigate("/dashboard")}
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <div className="flex-1">
            <h1 className="font-semibold">Book Parking</h1>
            <p className="text-sm text-muted-foreground">{lot.name}</p>
          </div>
          <Badge variant={step === 3 ? "default" : "secondary"}>
            Step {step} of 3
          </Badge>
        </div>
      </header>

      {/* Progress Bar */}
      <div className="bg-card border-b border-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-sm mt-2">
            <span className={step >= 1 ? "text-primary font-medium" : "text-muted-foreground"}>
              {t("selectDate")}
            </span>
            <span className={step >= 2 ? "text-primary font-medium" : "text-muted-foreground"}>
              {t("paymentMethod")}
            </span>
            <span className={step >= 3 ? "text-primary font-medium" : "text-muted-foreground"}>
              {t("bookingConfirmed")}
            </span>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">

            {/* Step 1 */}
            {step === 1 && (
              <>
                <div className="bg-card border border-border rounded-lg p-6">
                  <h2 className="text-lg font-semibold mb-4">Parking Details</h2>
                  <div className="space-y-4">
                    <div>
                      <Label>{t("selectDate")}</Label>
                      <Popover>
                        <PopoverTrigger asChild>
                          <Button variant="outline" className="w-full justify-start mt-2">
                            <CalendarIcon className="mr-2 w-4 h-4" />
                            {format(date, "PPP")}
                          </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar
                            mode="single"
                            selected={date}
                            onSelect={(d) => d && setDate(d)}
                            initialFocus
                            disabled={(d) => d < new Date(new Date().setHours(0, 0, 0, 0))}
                          />
                        </PopoverContent>
                      </Popover>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="startTime">{t("startTime")}</Label>
                        <Input
                          id="startTime"
                          type="time"
                          value={startTime}
                          onChange={(e) => setStartTime(e.target.value)}
                          className="mt-2"
                        />
                      </div>
                      <div>
                        <Label>{t("duration")}</Label>
                        <select
                          value={duration}
                          onChange={(e) => setDuration(Number(e.target.value))}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm mt-2 focus:outline-none focus:ring-2 focus:ring-primary"
                        >
                          <option value={1}>1 hour</option>
                          <option value={2}>2 hours</option>
                          <option value={3}>3 hours</option>
                          <option value={4}>4 hours</option>
                          <option value={6}>6 hours</option>
                          <option value={8}>8 hours</option>
                          <option value={24}>Full day</option>
                        </select>
                      </div>
                    </div>

                    <div>
                      <Label htmlFor="vehicle">{t("vehicleNumber")}</Label>
                      <div className="relative mt-2">
                        <Car className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                        <Input
                          id="vehicle"
                          value={vehicleNumber}
                          onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
                          className="pl-10"
                          placeholder="MH 12 AB 1234"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Format: MH 12 AB 1234</p>
                    </div>
                  </div>
                </div>

                <Button
                  className="w-full h-12"
                  onClick={() => {
                    if (!vehicleNumber.trim()) { toast.error("Please enter vehicle number."); return; }
                    setStep(2);
                  }}
                >
                  {t("continueToPayment")}
                </Button>
              </>
            )}

            {/* Step 2 */}
            {step === 2 && (
              <>
                <div className="bg-card border border-border rounded-lg p-6">
                  <h2 className="text-lg font-semibold mb-4">{t("paymentMethod")}</h2>
                  <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                    <div className="space-y-3">
                      {[
                        { value: "upi", label: "UPI", sub: "GPay, PhonePe, Paytm", emoji: "📱" },
                        { value: "card", label: "Card", sub: "Credit / Debit Card", emoji: "💳" },
                        { value: "wallet", label: "Wallet", sub: "ParkAssist Wallet (₹850 balance)", emoji: "👝" },
                        { value: "netbanking", label: "Net Banking", sub: "All major banks", emoji: "🏦" },
                      ].map(opt => (
                        <label
                          key={opt.value}
                          className={`flex items-center gap-3 p-4 border-2 rounded-lg cursor-pointer transition-colors ${paymentMethod === opt.value ? "border-primary bg-primary/5" : "border-border hover:border-primary/40"}`}
                        >
                          <RadioGroupItem value={opt.value} id={opt.value} />
                          <span className="text-xl">{opt.emoji}</span>
                          <div className="flex-1">
                            <div className="font-medium">{opt.label}</div>
                            <div className="text-sm text-muted-foreground">{opt.sub}</div>
                          </div>
                        </label>
                      ))}
                    </div>
                  </RadioGroup>
                </div>

                <div className="bg-card border border-border rounded-lg p-6">
                  <h2 className="text-lg font-semibold mb-4">{t("promoCode")}</h2>
                  <div className="flex gap-2">
                    <Input
                      placeholder={t("enterPromoCode")}
                      value={promoCode}
                      onChange={(e) => { setPromoCode(e.target.value.toUpperCase()); setPromoApplied(false); }}
                      disabled={promoApplied}
                    />
                    <Button variant={promoApplied ? "secondary" : "outline"} onClick={handleApplyPromo} disabled={promoApplied}>
                      {promoApplied ? "✓ Applied" : t("apply")}
                    </Button>
                  </div>
                  {promoApplied && (
                    <p className="text-sm text-green-600 dark:text-green-400 mt-2 flex items-center gap-1">
                      <CheckCircle2 className="w-4 h-4" />
                      Promo applied! ₹50 off your booking.
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-2">Try: FIRST50 for ₹50 off</p>
                </div>

                <div className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Shield className="w-4 h-4" />
                  <span>Secured by Razorpay • SSL Encrypted</span>
                </div>

                <Button className="w-full h-12" onClick={handlePayment}>
                  Pay ₹{finalAmount} Securely
                </Button>
              </>
            )}

            {/* Step 3 */}
            {step === 3 && (
              <>
                <div className="bg-card border border-border rounded-lg p-8 text-center">
                  <div className="w-20 h-20 rounded-full bg-secondary/10 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle2 className="w-10 h-10 text-secondary" />
                  </div>
                  <h2 className="text-2xl font-bold mb-2">{t("bookingConfirmed")}</h2>
                  <p className="text-muted-foreground mb-6">Your parking spot has been reserved</p>

                  <div className="bg-background p-6 rounded-lg mb-6">
                    <div className="mb-4">
                      <div className="text-sm text-muted-foreground mb-1">Booking ID</div>
                      <div className="text-lg font-semibold font-mono">{bookingRef}</div>
                    </div>

                    <div className="flex justify-center mb-4">
                      <div className="bg-white p-4 rounded-lg shadow-sm">
                        <QRCodeSVG value={bookingRef} size={180} />
                      </div>
                    </div>

                    <p className="text-sm text-muted-foreground">
                      Scan this QR code at the parking entrance
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-left">
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Date</div>
                      <div className="font-medium">{format(date, "PPP")}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Time</div>
                      <div className="font-medium">{startTime} ({duration}h)</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Vehicle</div>
                      <div className="font-medium">{vehicleNumber}</div>
                    </div>
                    <div>
                      <div className="text-sm text-muted-foreground mb-1">Amount Paid</div>
                      <div className="font-medium text-green-600 dark:text-green-400">₹{finalAmount}</div>
                    </div>
                  </div>
                </div>

                <div className="flex gap-3">
                  <Button
                    variant="outline"
                    className="flex-1 flex items-center gap-2"
                    onClick={handleAddToCalendar}
                  >
                    <CalendarIcon className="w-4 h-4" />
                    {t("addToCalendar")}
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 flex items-center gap-2"
                    onClick={handleGetDirections}
                  >
                    <ExternalLink className="w-4 h-4" />
                    {t("getDirections")}
                  </Button>
                </div>

                <Link to="/dashboard" className="block">
                  <Button className="w-full">{t("backToDashboard")}</Button>
                </Link>
              </>
            )}
          </div>

          {/* Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-card border border-border rounded-lg p-6 sticky top-24">
              <h3 className="font-semibold mb-4">Booking Summary</h3>

              <div className="space-y-4">
                <div>
                  <div className="font-medium mb-1">{lot.name}</div>
                  <div className="text-sm text-muted-foreground mb-3">{lot.address}</div>
                  <div className="flex items-center gap-4 text-sm">
                    <div className="flex items-center gap-1">
                      <Star className="w-4 h-4 text-accent fill-accent" />
                      <span>{lot.rating}</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="w-4 h-4 text-muted-foreground" />
                      <span>{lot.distance} {t("kmAway")}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm font-medium">Parking Details</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Date:</span>
                      <span>{format(date, "PP")}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Time:</span>
                      <span>{startTime}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Duration:</span>
                      <span>{duration} hours</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Vehicle:</span>
                      <span className="font-mono text-xs">{vehicleNumber}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Parking Fee:</span>
                      <span>₹{lot.pricePerHour} × {duration}h</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-muted-foreground">Subtotal:</span>
                      <span>₹{totalAmount}</span>
                    </div>
                    {discount > 0 && (
                      <div className="flex justify-between text-green-600 dark:text-green-400">
                        <span>Promo (FIRST50):</span>
                        <span>-₹{discount}</span>
                      </div>
                    )}
                    <div className="flex justify-between font-semibold text-base pt-2 border-t border-border">
                      <span>Total:</span>
                      <span>₹{finalAmount}</span>
                    </div>
                  </div>
                </div>

                <div className="border-t border-border pt-4">
                  <div className="text-sm font-medium mb-2">Amenities</div>
                  <div className="flex flex-wrap gap-2">
                    {lot.amenities.map((amenity) => (
                      <Badge key={amenity} variant="secondary" className="text-xs">
                        {amenity.replace("_", " ")}
                      </Badge>
                    ))}
                  </div>
                </div>

                {/* Hours Info */}
                <div className="border-t border-border pt-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-muted-foreground">Hours:</span>
                    <span className="font-medium">{lot.openTime} – {lot.closeTime}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}