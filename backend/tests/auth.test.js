import { describe, it, before, after, beforeEach } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";
import { setupTestDB, clearTestDB, teardownTestDB, createAdminUser } from "./testHelper.js";

const { default: app } = await import("../src/app.js");

describe("Auth API", () => {
  before(async () => {
    await setupTestDB();
  });

  beforeEach(async () => {
    await clearTestDB();
  });

  after(async () => {
    await teardownTestDB();
  });

  it("registers a new user and never allows self-elevation to admin", async () => {
    const res = await request(app).post("/api/auth/register").send({
      fullName: "Abebe Bikila",
      email: "abebe@example.com",
      password: "Password123",
      role: "admin", // attempted privilege escalation must be ignored
    });

    assert.equal(res.status, 201);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.user.role, "user");
    assert.equal(res.body.data.user.password, undefined);
    assert.ok(res.body.data.token);
  });

  it("prevents duplicate email registration", async () => {
    await request(app).post("/api/auth/register").send({
      fullName: "First User",
      email: "dup@example.com",
      password: "Password123",
    });

    const res = await request(app).post("/api/auth/register").send({
      fullName: "Second User",
      email: "dup@example.com",
      password: "Password123",
    });

    assert.equal(res.status, 409);
    assert.equal(res.body.success, false);
  });

  it("authenticates user and retrieves profile via /api/auth/me", async () => {
    await request(app).post("/api/auth/register").send({
      fullName: "Meron Tadesse",
      email: "meron@example.com",
      password: "Password123",
    });

    const loginRes = await request(app).post("/api/auth/login").send({
      email: "meron@example.com",
      password: "Password123",
      role: "user",
    });

    assert.equal(loginRes.status, 200);
    const token = loginRes.body.data.token;

    const meRes = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${token}`);

    assert.equal(meRes.status, 200);
    assert.equal(meRes.body.data.user.email, "meron@example.com");
  });

  it("separates admin login from normal user login", async () => {
    await createAdminUser();

    const wrongRoleRes = await request(app).post("/api/auth/login").send({
      email: "admin.test@hahurentals.com",
      password: "Password123",
      role: "user",
    });
    assert.equal(wrongRoleRes.status, 403);

    const adminRes = await request(app).post("/api/auth/admin/login").send({
      email: "admin.test@hahurentals.com",
      password: "Password123",
    });
    assert.equal(adminRes.status, 200);
    assert.equal(adminRes.body.data.user.role, "admin");
  });

  it("changes password and invalidates previous tokens", async () => {
    const reg = await request(app).post("/api/auth/register").send({
      fullName: "Samuel K",
      email: "samuel@example.com",
      password: "OldPassword1",
    });
    const oldToken = reg.body.data.token;

    const changeRes = await request(app)
      .patch("/api/auth/change-password")
      .set("Authorization", `Bearer ${oldToken}`)
      .send({
        currentPassword: "OldPassword1",
        newPassword: "NewPassword2",
      });
    assert.equal(changeRes.status, 200);

    const oldTokenCheck = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${oldToken}`);
    assert.equal(oldTokenCheck.status, 401);

    const newTokenCheck = await request(app)
      .get("/api/auth/me")
      .set("Authorization", `Bearer ${changeRes.body.data.token}`);
    assert.equal(newTokenCheck.status, 200);
  });
});
