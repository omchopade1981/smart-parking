export type ParkingLot = {
  id: string;
  name: string;
  address: string;
  city: string;
  latitude: number;
  longitude: number;
  totalSlots: number;
  availableSlots: number;
  pricePerHour: number;
  pricePerDay?: number;
  amenities: string[];
  images: string[];
  rating: number;
  totalRatings: number;
  distance?: number;
  openTime: string;
  closeTime: string;
};

export type Booking = {
  id: string;
  bookingRef: string;
  lotName: string;
  startTime: Date;
  endTime: Date;
  amount: number;
  status: "PENDING" | "CONFIRMED" | "ACTIVE" | "COMPLETED" | "CANCELLED";
  vehicleNumber: string;
  qrCode?: string;
};

export type SlotType = "CAR" | "BIKE" | "EV";
export type SlotStatus = "AVAILABLE" | "OCCUPIED" | "RESERVED";

export type ParkingSlot = {
  id: string;
  lotId: string;
  slotNumber: string;
  type: SlotType;
  status: SlotStatus;
  floor?: number;
};

export type OperatorProfile = {
  id: string;
  name: string;
  email: string;
  phone: string;
  managedLotIds: string[];
};

export const mockOperatorProfile: OperatorProfile = {
  id: "op-001",
  name: "Rajesh Kumar",
  email: "operator@parkassist.in",
  managedLotIds: [
    "lot-swargate-1",
    "lot-swargate-2",
    "lot-swargate-3",
    "lot-swargate-4",
  ],
  phone: "+91 98765 43210",
};

// Generate realistic slot data for a lot
function generateSlots(lotId: string, total: number, available: number): ParkingSlot[] {
  const slots: ParkingSlot[] = [];
  const types: SlotType[] = ["CAR", "BIKE", "EV"];
  const occupied = total - available;
  let occupiedCount = 0;

  for (let i = 1; i <= total; i++) {
    const type: SlotType =
      i % 15 === 0 ? "EV" : i % 5 === 0 ? "BIKE" : "CAR";
    const shouldOccupy = occupiedCount < occupied && Math.random() > 0.4;
    const status: SlotStatus = shouldOccupy ? "OCCUPIED" : "AVAILABLE";
    if (shouldOccupy) occupiedCount++;
    slots.push({
      id: `${lotId}-slot-${i}`,
      lotId,
      slotNumber: `${String.fromCharCode(65 + Math.floor((i - 1) / 20))}${((i - 1) % 20) + 1}`,
      type,
      status,
      floor: Math.floor((i - 1) / 50) + 1,
    });
  }
  return slots;
}

// Only generate slots for the first 4 lots (operator-managed) to keep bundle small
export const mockParkingSlots: ParkingSlot[] = [
  ...generateSlots("lot-swargate-1", 80, 30),
  ...generateSlots("lot-swargate-2", 60, 40),
  ...generateSlots("lot-swargate-3", 100, 10),
  ...generateSlots("lot-swargate-4", 60, 35),
];

// Pune / Swargate area parking lots (primary)
export const mockParkingLots: ParkingLot[] = [
  {
    id: "lot-swargate-1",
    name: "Swargate Bus Stand Parking",
    address: "Swargate, Pune – 411042",
    city: "Pune",
    latitude: 18.5018,
    longitude: 73.8636,
    totalSlots: 350,
    availableSlots: 82,
    pricePerHour: 30,
    pricePerDay: 250,
    amenities: ["covered", "cctv", "24x7", "handicap"],
    images: [],
    rating: 4.1,
    totalRatings: 1420,
    distance: 0.2,
    openTime: "00:00",
    closeTime: "23:59",
  },
  {
    id: "lot-swargate-2",
    name: "Nehru Stadium Parking",
    address: "Tilak Road, Near Nehru Stadium, Swargate",
    city: "Pune",
    latitude: 18.5070,
    longitude: 73.8590,
    totalSlots: 200,
    availableSlots: 145,
    pricePerHour: 25,
    pricePerDay: 200,
    amenities: ["cctv", "24x7"],
    images: [],
    rating: 3.9,
    totalRatings: 870,
    distance: 0.6,
    openTime: "06:00",
    closeTime: "23:00",
  },
  {
    id: "lot-swargate-3",
    name: "Market Yard Multi-Level Parking",
    address: "Market Yard Road, Gultekdi, Pune",
    city: "Pune",
    latitude: 18.4960,
    longitude: 73.8600,
    totalSlots: 500,
    availableSlots: 12,
    pricePerHour: 40,
    pricePerDay: 350,
    amenities: ["covered", "ev_charging", "cctv", "24x7"],
    images: [],
    rating: 4.5,
    totalRatings: 2150,
    distance: 0.9,
    openTime: "00:00",
    closeTime: "23:59",
  },
  {
    id: "lot-swargate-4",
    name: "Sadhu Vaswani Chowk Parking",
    address: "Sadhu Vaswani Chowk, Near Hotel Amir",
    city: "Pune",
    latitude: 18.5035,
    longitude: 73.8680,
    totalSlots: 180,
    availableSlots: 97,
    pricePerHour: 35,
    pricePerDay: 300,
    amenities: ["cctv", "covered"],
    images: [],
    rating: 4.2,
    totalRatings: 650,
    distance: 1.1,
    openTime: "07:00",
    closeTime: "22:00",
  },
  {
    id: "lot-swargate-5",
    name: "Bibwewadi Corner Smart Parking",
    address: "Bibwewadi Road, Near Pune-Satara Highway",
    city: "Pune",
    latitude: 18.4880,
    longitude: 73.8620,
    totalSlots: 280,
    availableSlots: 190,
    pricePerHour: 20,
    pricePerDay: 180,
    amenities: ["cctv", "24x7", "ev_charging"],
    images: [],
    rating: 4.0,
    totalRatings: 430,
    distance: 1.4,
    openTime: "00:00",
    closeTime: "23:59",
  },
  {
    id: "lot-swargate-6",
    name: "Parvati Paytha Community Parking",
    address: "Parvati Hill Road, Parvati Paytha, Pune",
    city: "Pune",
    latitude: 18.5000,
    longitude: 73.8480,
    totalSlots: 120,
    availableSlots: 55,
    pricePerHour: 20,
    pricePerDay: 160,
    amenities: ["cctv"],
    images: [],
    rating: 3.7,
    totalRatings: 320,
    distance: 2.1,
    openTime: "06:00",
    closeTime: "22:00",
  },
  {
    id: "lot-swargate-7",
    name: "Fatima Nagar Metro Parking",
    address: "Fatima Nagar, Near Satara Road Metro Stop",
    city: "Pune",
    latitude: 18.4940,
    longitude: 73.8760,
    totalSlots: 400,
    availableSlots: 222,
    pricePerHour: 30,
    pricePerDay: 260,
    amenities: ["covered", "cctv", "24x7", "ev_charging"],
    images: [],
    rating: 4.6,
    totalRatings: 980,
    distance: 2.5,
    openTime: "00:00",
    closeTime: "23:59",
  },
  {
    id: "lot-swargate-8",
    name: "Katraj Chowk Parking",
    address: "Katraj Chowk, Satara Road, Pune",
    city: "Pune",
    latitude: 18.4735,
    longitude: 73.8585,
    totalSlots: 220,
    availableSlots: 38,
    pricePerHour: 25,
    pricePerDay: 200,
    amenities: ["cctv", "24x7"],
    images: [],
    rating: 3.8,
    totalRatings: 560,
    distance: 3.2,
    openTime: "00:00",
    closeTime: "23:59",
  },
];

export const mockBookings: Booking[] = [
  {
    id: "book1",
    bookingRef: "PK-2026-001234",
    lotName: "Swargate Bus Stand Parking",
    startTime: new Date("2026-04-10T14:00:00"),
    endTime: new Date("2026-04-10T18:00:00"),
    amount: 120,
    status: "COMPLETED",
    vehicleNumber: "MH 12 AB 1234",
  },
  {
    id: "book2",
    bookingRef: "PK-2026-001567",
    lotName: "Market Yard Multi-Level Parking",
    startTime: new Date("2026-04-08T09:00:00"),
    endTime: new Date("2026-04-08T17:00:00"),
    amount: 320,
    status: "COMPLETED",
    vehicleNumber: "MH 12 AB 1234",
  },
  {
    id: "book3",
    bookingRef: "PK-2026-001890",
    lotName: "Fatima Nagar Metro Parking",
    startTime: new Date("2026-04-13T10:00:00"),
    endTime: new Date("2026-04-13T14:00:00"),
    amount: 120,
    status: "CONFIRMED",
    vehicleNumber: "MH 12 AB 1234",
    qrCode: "PK-2026-001890",
  },
];

// Swargate, Pune center coordinates
export const PUNE_SWARGATE_CENTER: [number, number] = [18.5018, 73.8636];

// Generate heatmap data around a given center
export function generateHeatmapData(center: [number, number], count: number = 80) {
  const data: [number, number, number][] = [];

  // Add dense clusters around real parking lots for realistic heatmap
  const hotspots = [
    { lat: 18.5018, lng: 73.8636, weight: 0.95 }, // Swargate Bus Stand
    { lat: 18.4960, lng: 73.8600, weight: 0.99 }, // Market Yard
    { lat: 18.5035, lng: 73.8680, weight: 0.7 },  // Sadhu Vaswani
    { lat: 18.4940, lng: 73.8760, weight: 0.4 },  // Fatima Nagar
    { lat: 18.5070, lng: 73.8590, weight: 0.6 },  // Nehru Stadium
  ];

  // Points around hotspots
  hotspots.forEach(h => {
    for (let i = 0; i < 12; i++) {
      const lat = h.lat + (Math.random() - 0.5) * 0.008;
      const lng = h.lng + (Math.random() - 0.5) * 0.008;
      data.push([lat, lng, h.weight * (0.7 + Math.random() * 0.3)]);
    }
  });

  // Random scatter
  for (let i = 0; i < count - hotspots.length * 12; i++) {
    const lat = center[0] + (Math.random() - 0.5) * 0.06;
    const lng = center[1] + (Math.random() - 0.5) * 0.06;
    const intensity = Math.random() * 0.5;
    data.push([lat, lng, intensity]);
  }

  return data;
}
