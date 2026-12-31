import env from "./environment.js";

export const paymentConfig = {
  defaultProvider: env.payment.provider,
  currency: env.defaultCurrency,
  chapa: {
    secretKey: env.payment.chapa.secretKey,
    publicKey: env.payment.chapa.publicKey,
    webhookSecret: env.payment.chapa.webhookSecret,
    apiBaseUrl: env.payment.chapa.apiBaseUrl,
    callbackUrl:
      env.payment.chapa.callbackUrl || `${env.backendUrl}/api/payments/webhook/chapa`,
    returnUrl:
      env.payment.chapa.returnUrl || `${env.frontendUrl}/checkout/callback`,
    isConfigured() {
      return Boolean(
        env.payment.chapa.secretKey &&
          !env.payment.chapa.secretKey.includes("your-chapa-secret-key")
      );
    },
    isWebhookConfigured() {
      return Boolean(
        env.payment.chapa.webhookSecret &&
          !env.payment.chapa.webhookSecret.includes("your-chapa-webhook-secret")
      );
    },
  },
};

export default paymentConfig;
