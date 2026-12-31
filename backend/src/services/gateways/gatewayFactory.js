import chapaGateway from "./chapaGateway.js";
import ApiError from "../../utils/ApiError.js";
import paymentConfig from "../../config/payment.js";

const gateways = {
  chapa: chapaGateway,
};

export function getPaymentGateway(provider = paymentConfig.defaultProvider) {
  const normalized = String(provider || "chapa").toLowerCase();
  const gateway = gateways[normalized];
  if (!gateway) {
    throw ApiError.badRequest(`Unsupported payment provider: ${normalized}`);
  }
  return gateway;
}

export function listSupportedGateways() {
  return [
    {
      id: "chapa",
      name: "Chapa",
      currency: paymentConfig.currency,
      configured: paymentConfig.chapa.isConfigured(),
      webhookConfigured: paymentConfig.chapa.isWebhookConfigured(),
      description: "Ethiopian payment gateway supporting Telebirr, CBE Birr, cards, and bank transfers.",
    },
  ];
}
