import crypto from "crypto";
import paymentConfig from "../../config/payment.js";
import ApiError from "../../utils/ApiError.js";

function splitName(fullName = "HAHU Customer") {
  const parts = String(fullName).trim().split(/\s+/);
  const firstName = parts[0] || "Customer";
  const lastName = parts.slice(1).join(" ") || "User";
  return { firstName, lastName };
}

export class ChapaGateway {
  constructor() {
    this.name = "chapa";
  }

  get config() {
    return paymentConfig.chapa;
  }

  ensureConfigured() {
    if (!this.config.isConfigured()) {
      throw ApiError.serviceUnavailable(
        "Chapa payment gateway is not configured. Set CHAPA_SECRET_KEY in backend/.env to enable live/sandbox payments.",
        "PAYMENT_GATEWAY_NOT_CONFIGURED"
      );
    }
  }

  async initializeTransaction({ amount, currency, email, fullName, phone, txRef, bookingCode, carName, returnUrl, callbackUrl }) {
    this.ensureConfigured();

    const { firstName, lastName } = splitName(fullName);

    const payload = {
      amount: String(Number(amount).toFixed(2)),
      currency: currency || paymentConfig.currency,
      email,
      first_name: firstName,
      last_name: lastName,
      tx_ref: txRef,
      callback_url: callbackUrl || this.config.callbackUrl,
      return_url: `${returnUrl || this.config.returnUrl}?tx_ref=${encodeURIComponent(txRef)}`,
      customization: {
        title: `HAHU Rental ${bookingCode}`.slice(0, 16),
        description: `Car rental payment for ${carName}`.replace(/[^a-zA-Z0-9\s._-]/g, "").slice(0, 90),
      },
    };

    if (phone) {
      payload.phone_number = phone;
    }

    const response = await fetch(`${this.config.apiBaseUrl}/transaction/initialize`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${this.config.secretKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    let body;
    try {
      body = await response.json();
    } catch {
      throw ApiError.serviceUnavailable("Invalid response received from Chapa gateway.");
    }

    if (!response.ok || body?.status !== "success" || !body?.data?.checkout_url) {
      throw ApiError.badRequest(
        body?.message || "Failed to initialize Chapa payment.",
        typeof body?.message === "object" ? body.message : null,
        "PAYMENT_INIT_FAILED"
      );
    }

    return {
      provider: this.name,
      checkoutUrl: body.data.checkout_url,
      providerTransactionId: body.data.reference || "",
      raw: body,
    };
  }

  async verifyTransaction(txRef) {
    this.ensureConfigured();

    const response = await fetch(
      `${this.config.apiBaseUrl}/transaction/verify/${encodeURIComponent(txRef)}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${this.config.secretKey}`,
        },
      }
    );

    let body;
    try {
      body = await response.json();
    } catch {
      throw ApiError.serviceUnavailable("Invalid verification response received from Chapa.");
    }

    if (!response.ok) {
      return {
        verified: false,
        status: "Pending",
        message: body?.message || "Unable to verify transaction with Chapa.",
        raw: body,
      };
    }

    const data = body?.data || {};
    const rawStatus = String(data.status || "").toLowerCase();

    let status = "Pending";
    if (body?.status === "success" && rawStatus === "success") {
      status = "Success";
    } else if (["failed", "error"].includes(rawStatus)) {
      status = "Failed";
    } else if (["cancelled", "canceled"].includes(rawStatus)) {
      status = "Cancelled";
    }

    return {
      verified: status === "Success",
      status,
      amount: Number(data.amount || 0),
      currency: String(data.currency || paymentConfig.currency).toUpperCase(),
      providerTransactionId: data.reference || data.ref_id || "",
      paymentMethod: data.method || "chapa",
      txRef: data.tx_ref || txRef,
      message: body?.message || "",
      raw: body,
    };
  }

  verifyWebhookSignature(rawBody, headers) {
    const signature = headers["x-chapa-signature"] || headers["chapa-signature"];
    if (!signature) {
      return false;
    }

    const secret = this.config.webhookSecret;
    if (!secret) {
      return false;
    }

    const payloadBuffer = Buffer.isBuffer(rawBody)
      ? rawBody
      : Buffer.from(typeof rawBody === "string" ? rawBody : JSON.stringify(rawBody));

    const expectedHash = crypto
      .createHmac("sha256", secret)
      .update(payloadBuffer)
      .digest("hex");

    const sigBuffer = Buffer.from(String(signature), "utf8");
    const expectedBuffer = Buffer.from(expectedHash, "utf8");

    if (sigBuffer.length !== expectedBuffer.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuffer, sigBuffer);
  }
}

export default new ChapaGateway();
