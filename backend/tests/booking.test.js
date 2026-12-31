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

function futureDate(daysFromNow) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

describe("Bookings API", () => {
  let adminToken;
  let userToken;
  let otherUserToken;
  let car;

  before(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    const admin = await createAdminUser();
    const user = await createRegularUser("first@example.com");
    const otherUser = await createRegularUser("second@example.com");
    adminToken = generateAccessToken(admin);
    userToken = generateAccessToken(user);
    otherUserToken = generateAccessToken(otherUser);
    car = await createSampleCar({ pricePerDay: 2000 });
  });

  after(async () => {
    await teardownTestDB();
  });

  it("calculates rental duration and total price on the server", async () => {
    const res = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        carId: car._id.toString(),
        pickupDate: futureDate(3),
        returnDate: futureDate(6),
        pickupLocation: "Bahir Dar Airport",
        returnLocation: "Bahir Dar City",
        options: { gps: true, insurance: false, childSeat: true },
        totalPrice: 1, // attempted client-side price tampering must be ignored
      });

    assert.equal(res.status, 201);
    assert.equal(res.body.data.booking.rentalDays, 3);
    assert.equal(res.body.data.booking.pricing.basePrice, 6000);
    // default addons: gps=150/day, childSeat=100/day -> 250 * 3 = 750
    assert.equal(res.body.data.booking.pricing.addonsPrice, 750);
    assert.equal(res.body.data.booking.pricing.totalPrice, 6750);
    assert.equal(res.body.data.booking.status, "Pending");
  });

  it("prevents overlapping bookings for the same vehicle", async () => {
    const first = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        carId: car._id.toString(),
        pickupDate: futureDate(5),
        returnDate: futureDate(10),
        pickupLocation: "Bahir Dar",
        returnLocation: "Bahir Dar",
      });
    assert.equal(first.status, 201);

    const overlap = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${otherUserToken}`)
      .send({
        carId: car._id.toString(),
        pickupDate: futureDate(7),
        returnDate: futureDate(12),
        pickupLocation: "Bahir Dar",
        returnLocation: "Bahir Dar",
      });
    assert.equal(overlap.status, 409);

    const nonOverlap = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${otherUserToken}`)
      .send({
        carId: car._id.toString(),
        pickupDate: futureDate(10),
        returnDate: futureDate(13),
        pickupLocation: "Bahir Dar",
        returnLocation: "Bahir Dar",
      });
    assert.equal(nonOverlap.status, 201);
  });

  it("prevents users from accessing other users' bookings and allows cancellation", async () => {
    const createRes = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        carId: car._id.toString(),
        pickupDate: futureDate(5),
        returnDate: futureDate(7),
        pickupLocation: "Bahir Dar",
        returnLocation: "Bahir Dar",
      });
    const bookingId = createRes.body.data.booking._id;

    const forbiddenView = await request(app)
      .get(`/api/bookings/${bookingId}`)
      .set("Authorization", `Bearer ${otherUserToken}`);
    assert.equal(forbiddenView.status, 403);

    const adminStatus = await request(app)
      .patch(`/api/bookings/${bookingId}/status`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({ status: "Confirmed" });
    assert.equal(adminStatus.status, 200);
    assert.equal(adminStatus.body.data.booking.status, "Confirmed");

    const cancelRes = await request(app)
      .patch(`/api/bookings/${bookingId}/cancel`)
      .set("Authorization", `Bearer ${userToken}`)
      .send({ reason: "Plans changed" });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.data.booking.status, "Cancelled");
  });
});
