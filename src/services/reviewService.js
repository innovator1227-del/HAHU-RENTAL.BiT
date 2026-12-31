import apiClient from "./api";

export const reviewService = {
  async getRecentReviews(limit = 6) {
    const { data } = await apiClient.get("/reviews/recent", { params: { limit } });
    return data.data.reviews;
  },
  async getCarReviews(carId) {
    const { data } = await apiClient.get(`/reviews/car/${carId}`);
    return data.data.reviews;
  },
  async createReview(payload) {
    const { data } = await apiClient.post("/reviews", payload);
    return data.data.review;
  },
  async deleteReview(id) {
    const { data } = await apiClient.delete(`/reviews/${id}`);
    return data.data;
  },
};

export default reviewService;
