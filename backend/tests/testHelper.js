import { MongoMemoryServer } from "mongodb-memory-server";
import mongoose from "mongoose";
import User from "../src/models/User.js";
import Car from "../src/models/Car.js";

process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-for-automated-tests-only";

let mongoServer;

export async function setupTestDB() {
  mongoServer = await MongoMemoryServer.create();
  const uri = mongoServer.getUri();
  await mongoose.connect(uri);
}

export async function clearTestDB() {
  const collections = mongoose.connection.collections;
  for (const key of Object.keys(collections)) {
    await collections[key].deleteMany({});
  }
}

export async function teardownTestDB() {
  await mongoose.disconnect();
  if (mongoServer) {
    await mongoServer.stop();
  }
}

export async function createAdminUser() {
  return User.create({
    fullName: "Test Admin",
    email: "admin.test@hahurentals.com",
    password: "Password123",
    role: "admin",
  });
}

export async function createRegularUser(email = "user.test@hahurentals.com") {
  return User.create({
    fullName: "Test Customer",
    email,
    password: "Password123",
    role: "user",
    phone: "0911223344",
  });
}

export async function createSampleCar(overrides = {}) {
  return Car.create({
    name: "Toyota Corolla Test",
    brand: "Toyota",
    model: "Corolla",
    year: 2023,
    category: "Economy",
    transmission: "Automatic",
    fuelType: "Petrol",
    seats: 5,
    description: "Clean city sedan for testing.",
    place: "Bahir Dar",
    pricePerDay: 2500,
    currency: "ETB",
    isAvailable: true,
    isFeatured: true,
    ...overrides,
  });
}
