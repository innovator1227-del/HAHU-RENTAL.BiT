import { describe, it, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import {
  setupTestDB,
  clearTestDB,
  teardownTestDB,
  createAdminUser,
  createRegularUser,
  createSampleCar,
} from "./testHelper.js";
import { generateAccessToken } from "../src/utils/generateToken.js";

const { default: app } = await import("../src/app.js");

describe("Cars API", () => {
  let adminToken;
  let userToken;

  before(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    const admin = await createAdminUser();
    const user = await createRegularUser();
    adminToken = generateAccessToken(admin);
    userToken = generateAccessToken(user);
  });

  after(async () => {
    await teardownTestDB();
  });

  it("forbids regular users from creating cars", async () => {
    const res = await request(app)
      .post("/api/cars")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        name: "Unauthorized Car",
        brand: "Toyota",
        description: "Should fail",
        place: "Bahir Dar",
        pricePerDay: 2000,
      });

    assert.equal(res.status, 403);
  });

  it("allows admins to create, update, and deactivate cars", async () => {
    const createRes = await request(app)
      .post("/api/cars")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        name: "Hyundai Tucson 2024",
        brand: "Hyundai",
        category: "SUV",
        description: "Modern SUV for long trips",
        place: "Addis Ababa",
        pricePerDay: 4500,
        isFeatured: true,
      });

    assert.equal(createRes.status, 201);
    const carId = createRes.body.data.car._id;

    const updateRes = await request(app)
      .patch(`/api/cars/${carId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ pricePerDay: 5000 });

    assert.equal(updateRes.status, 200);
    assert.equal(updateRes.body.data.car.pricePerDay, 5000);

    const deleteRes = await request(app)
      .delete(`/api/cars/${carId}`)
      .set("Authorization", `Bearer ${adminToken}`);

    assert.equal(deleteRes.status, 200);
    assert.equal(deleteRes.body.data.deactivated, true);

    const listRes = await request(app).get("/api/cars");
    assert.equal(listRes.body.data.cars.length, 0);
  });

  it("filters and searches cars accurately", async () => {
    await createSampleCar({ name: "Toyota Corolla", brand: "Toyota", category: "Economy", pricePerDay: 2500, place: "Bahir Dar" });
    await createSampleCar({ name: "Mercedes E350", brand: "Mercedes-Benz", category: "Luxury", pricePerDay: 8500, place: "Addis Ababa" });

    const byCategory = await request(app).get("/api/cars?category=Luxury");
    assert.equal(byCategory.status, 200);
    assert.equal(byCategory.body.data.cars.length, 1);
    assert.equal(byCategory.body.data.cars[0].name, "Mercedes E350");

    const bySearch = await request(app).get("/api/cars?search=Corolla&maxPrice=3000");
    assert.equal(bySearch.status, 200);
    assert.equal(bySearch.body.data.cars.length, 1);
    assert.equal(bySearch.body.data.cars[0].brand, "Toyota");
  });
});
