import apiClient from "./api";

export const bookingService = {
  async checkAvailability(params) {
    const { data } = await apiClient.get("/bookings/availability", { params });
    return data.data;
  },
  async createBooking(payload) {
    const { data } = await apiClient.post("/bookings", payload);
    return data.data.booking;
  },
  async getMyBookings(params = {}) {
    const { data } = await apiClient.get("/bookings/my", { params });
    return { bookings: data.data.bookings, meta: data.meta };
  },
  async getAllBookings(params = {}) {
    const { data } = await apiClient.get("/bookings", { params });
    return { bookings: data.data.bookings, meta: data.meta };
  },
  async getBookingById(id) {
    const { data } = await apiClient.get(`/bookings/${id}`);
    return data.data.booking;
  },
  async cancelBooking(id, reason = "") {
    const { data } = await apiClient.patch(`/bookings/${id}/cancel`, { reason });
    return data.data.booking;
  },
  async updateBookingStatus(id, status, reason = "") {
    const { data } = await apiClient.patch(`/bookings/${id}/status`, { status, reason });
    return data.data.booking;
  },
};

export default bookingService;
