import dotenv from "dotenv";
import { connectDatabase, disconnectDatabase } from "../config/database.js";
import User from "../models/User.js";
import Car from "../models/Car.js";
import Setting from "../models/Setting.js";

dotenv.config();

const SEED_CARS = [
  {
    name: "Toyota Corolla 2023",
    brand: "Toyota",
    model: "Corolla",
    year: 2023,
    category: "Economy",
    transmission: "Automatic",
    fuelType: "Petrol",
    seats: 5,
    plateNumber: "ET-3-10241",
    description: "Reliable, fuel-efficient sedan ideal for daily city trips and business commutes.",
    place: "Bahir Dar",
    pricePerDay: 2500,
    currency: "ETB",
    image: "https://images.unsplash.com/photo-1623869675781-80aa31012a5a?auto=format&fit=crop&w=900&q=80",
    features: ["Air Conditioning", "Bluetooth Audio", "Backup Camera", "USB Charging"],
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: "Hyundai Tucson 2024",
    brand: "Hyundai",
    model: "Tucson",
    year: 2024,
    category: "SUV",
    transmission: "Automatic",
    fuelType: "Petrol",
    seats: 5,
    plateNumber: "ET-3-20488",
    description: "Spacious modern SUV built for family adventures and comfortable highway travel.",
    place: "Addis Ababa",
    pricePerDay: 4500,
    currency: "ETB",
    image: "https://images.unsplash.com/photo-1633695031772-5e32b5e0b1a0?auto=format&fit=crop&w=900&q=80",
    features: ["All-Wheel Drive", "Sunroof", "Apple CarPlay", "Cruise Control"],
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: "Mercedes-Benz E-Class",
    brand: "Mercedes-Benz",
    model: "E350",
    year: 2023,
    category: "Luxury",
    transmission: "Automatic",
    fuelType: "Hybrid",
    seats: 5,
    plateNumber: "ET-3-88012",
    description: "Executive luxury sedan for VIP airport transfers, weddings, and corporate guests.",
    place: "Addis Ababa",
    pricePerDay: 8500,
    currency: "ETB",
    image: "https://images.unsplash.com/photo-1618843479313-40f8afb4b4d8?auto=format&fit=crop&w=900&q=80",
    features: ["Leather Interior", "Climate Control", "Premium Sound", "Chauffeur Optional"],
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: "Toyota Land Cruiser Prado",
    brand: "Toyota",
    model: "Prado TX",
    year: 2022,
    category: "VIP",
    transmission: "Automatic",
    fuelType: "Diesel",
    seats: 7,
    plateNumber: "ET-3-44210",
    description: "Rugged 4x4 SUV engineered for long-distance regional travel across Ethiopia.",
    place: "Bahir Dar",
    pricePerDay: 7200,
    currency: "ETB",
    image: "https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?auto=format&fit=crop&w=900&q=80",
    features: ["4x4 Capability", "7 Seats", "Roof Rack", "Dual Zone AC"],
    isAvailable: true,
    isFeatured: true,
  },
  {
    name: "Toyota HiAce Minibus",
    brand: "Toyota",
    model: "HiAce",
    year: 2022,
    category: "Van",
    transmission: "Manual",
    fuelType: "Diesel",
    seats: 14,
    plateNumber: "ET-3-55901",
    description: "Comfortable group transport van suitable for corporate teams and tourism groups.",
    place: "Gondar",
    pricePerDay: 6000,
    currency: "ETB",
    image: "https://images.unsplash.com/photo-1559416523-140ddc3d238c?auto=format&fit=crop&w=900&q=80",
    features: ["14 Passenger Seats", "Large Luggage Space", "AC", "Experienced Driver Option"],
    isAvailable: true,
    isFeatured: false,
  },
  {
    name: "Suzuki Dzire 2023",
    brand: "Suzuki",
    model: "Dzire",
    year: 2023,
    category: "Economy",
    transmission: "Manual",
    fuelType: "Petrol",
    seats: 5,
    plateNumber: "ET-3-61209",
    description: "Budget-friendly compact sedan offering great fuel economy for city travel.",
    place: "Hawassa",
    pricePerDay: 1900,
    currency: "ETB",
    image: "https://images.unsplash.com/photo-1549317661-bd32c8ce0db2?auto=format&fit=crop&w=900&q=80",
    features: ["Low Fuel Consumption", "Air Conditioning", "USB Audio"],
    isAvailable: true,
    isFeatured: false,
  },
];

async function seed() {
  await connectDatabase();

  const adminEmail = (process.env.SEED_ADMIN_EMAIL || "admin@hahurentals.com").toLowerCase();
  const adminPassword = process.env.SEED_ADMIN_PASSWORD;
  const adminName = process.env.SEED_ADMIN_NAME || "HAHU Admin";

  if (!adminPassword) {
    console.warn(
      "Skipping admin creation: set SEED_ADMIN_PASSWORD in backend/.env to seed an administrator account."
    );
  } else {
    const existingAdmin = await User.findOne({ email: adminEmail });
    if (!existingAdmin) {
      await User.create({
        fullName: adminName,
        email: adminEmail,
        password: adminPassword,
        role: "admin",
        phone: "+251978797484",
        address: "Bahir Dar, Ethiopia",
      });
      console.log(`Seeded admin account: ${adminEmail}`);
    } else {
      console.log(`Admin account already exists: ${adminEmail}`);
    }
  }

  await Setting.findOneAndUpdate(
    { key: "global" },
    { $setOnInsert: { key: "global" } },
    { upsert: true }
  );
  console.log("Ensured global platform settings document.");

  let createdCount = 0;
  for (const car of SEED_CARS) {
    const exists = await Car.findOne({ plateNumber: car.plateNumber });
    if (!exists) {
      await Car.create(car);
      createdCount += 1;
    }
  }
  console.log(`Seeded ${createdCount} new vehicles (${SEED_CARS.length - createdCount} already existed).`);

  await disconnectDatabase();
}

seed().catch(async (err) => {
  console.error("Seed error:", err.message);
  await disconnectDatabase();
  process.exit(1);
});
