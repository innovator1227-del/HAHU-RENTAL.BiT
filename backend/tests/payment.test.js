import { describe, it, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import crypto from "crypto";
import request from "supertest";
import {
  setupTestDB,
  clearTestDB,
  teardownTestDB,
  createRegularUser,
  createSampleCar,
} from "./testHelper.js";
import { generateAccessToken } from "../src/utils/generateToken.js";
import env from "../src/config/environment.js";
import Payment from "../src/models/Payment.js";

const { default: app } = await import("../src/app.js");

function futureDate(daysFromNow) {
  const d = new Date();
  d.setUTCDate(d.getUTCDate() + daysFromNow);
  return d.toISOString().slice(0, 10);
}

describe("Payments API", () => {
  let user;
  let userToken;
  let booking;

  before(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
    user = await createRegularUser();
    userToken = generateAccessToken(user);
    const car = await createSampleCar({ pricePerDay: 3000 });

    const bookingRes = await request(app)
      .post("/api/bookings")
      .set("Authorization", `Bearer ${userToken}`)
      .send({
        carId: car._id.toString(),
        pickupDate: futureDate(4),
        returnDate: futureDate(6),
        pickupLocation: "Bahir Dar",
        returnLocation: "Bahir Dar",
      });
    booking = bookingRes.body.data.booking;
  });

  after(async () => {
    await teardownTestDB();
  });

  it("reports Chapa provider configuration status honestly", async () => {
    const res = await request(app).get("/api/payments/providers");
    assert.equal(res.status, 200);
    assert.equal(res.body.data.providers[0].id, "chapa");
    assert.equal(typeof res.body.data.providers[0].configured, "boolean");
  });

  it("does not simulate fake payment success when Chapa credentials are missing", async () => {
    env.payment.chapa.secretKey = "";
    const res = await request(app)
      .post("/api/payments/initiate")
      .set("Authorization", `Bearer ${userToken}`)
      .send({ bookingId: booking._id });

    assert.equal(res.status, 503);
    assert.equal(res.body.code, "PAYMENT_GATEWAY_NOT_CONFIGURED");
  });

  it("rejects webhooks with invalid signatures", async () => {
    env.payment.chapa.webhookSecret = "real-webhook-secret";
    const res = await request(app)
      .post("/api/payments/webhook/chapa")
      .set("x-chapa-signature", "tampered-invalid-signature")
      .send({ tx_ref: "TX-FAKE-123", status: "success" });

    assert.equal(res.status, 401);
    assert.equal(res.body.code, "INVALID_WEBHOOK_SIGNATURE");
  });

  it("accepts signed webhook and updates booking only after server verification", async () => {
    env.payment.chapa.secretKey = "CHASECK_TEST-mock-key";
    env.payment.chapa.webhookSecret = "test-webhook-secret";

    const payment = await Payment.create({
      booking: booking._id,
      user: user._id,
      provider: "chapa",
      txRef: "TX-TEST-VERIFY-001",
      amount: booking.pricing.totalPrice,
      currency: "ETB",
      status: "Pending",
    });

    const originalFetch = global.fetch;
    global.fetch = async (url) => {
      if (String(url).includes("/transaction/verify/")) {
        return {
          ok: true,
          json: async () => ({
            status: "success",
            message: "Payment details",
            data: {
              tx_ref: payment.txRef,
              amount: String(booking.pricing.totalPrice),
              currency: "ETB",
              status: "success",
              reference: "CHAPA-REF-999",
              method: "telebirr",
            },
          }),
        };
      }
      return originalFetch(url);
    };

    try {
      const payload = JSON.stringify({ tx_ref: payment.txRef, status: "success" });
      const signature = crypto
        .createHmac("sha256", env.payment.chapa.webhookSecret)
        .update(payload)
        .digest("hex");

      const res = await request(app)
        .post("/api/payments/webhook/chapa")
        .set("Content-Type", "application/json")
        .set("x-chapa-signature", signature)
        .send(payload);

      assert.equal(res.status, 200);
      assert.equal(res.body.data.status, "Success");

      const updatedBookingRes = await request(app)
        .get(`/api/bookings/${booking._id}`)
        .set("Authorization", `Bearer ${userToken}`);
      assert.equal(updatedBookingRes.body.data.booking.paymentStatus, "Paid");
      assert.equal(updatedBookingRes.body.data.booking.status, "Confirmed");
    } finally {
      global.fetch = originalFetch;
    }
  });
});
