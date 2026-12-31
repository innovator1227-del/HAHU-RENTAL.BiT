import apiClient from "./api";

export const paymentService = {
  async getProviders() {
    const { data } = await apiClient.get("/payments/providers");
    return data.data.providers;
  },
  async initiatePayment(bookingId, provider = "chapa") {
    const { data } = await apiClient.post("/payments/initiate", { bookingId, provider });
    return data.data;
  },
  async verifyPayment(txRef) {
    const { data } = await apiClient.get(`/payments/verify/${encodeURIComponent(txRef)}`);
    return data.data;
  },
  async getMyPayments(params = {}) {
    const { data } = await apiClient.get("/payments/my", { params });
    return { payments: data.data.payments, meta: data.meta };
  },
  async getAllPayments(params = {}) {
    const { data } = await apiClient.get("/payments", { params });
    return { payments: data.data.payments, meta: data.meta };
  },
};

export default paymentService;
