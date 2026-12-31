import apiClient from "./api";

export const userService = {
  async getProfile() {
    const { data } = await apiClient.get("/users/profile");
    return data.data.user;
  },
  async updateProfile(payload) {
    const { data } = await apiClient.patch("/users/profile", payload);
    return data.data.user;
  },
  async getActivity() {
    const { data } = await apiClient.get("/users/activity");
    return data.data;
  },
  async getFavorites() {
    const { data } = await apiClient.get("/users/favorites");
    return data.data.cars;
  },
  async toggleFavorite(carId) {
    const { data } = await apiClient.post(`/users/favorites/${carId}`);
    return data.data;
  },
  async listUsers(params = {}) {
    const { data } = await apiClient.get("/users", { params });
    return { users: data.data.users, meta: data.meta };
  },
  async getUserById(id) {
    const { data } = await apiClient.get(`/users/${id}`);
    return data.data;
  },
  async updateUserRole(id, role) {
    const { data } = await apiClient.patch(`/users/${id}/role`, { role });
    return data.data.user;
  },
  async updateUserStatus(id, isActive) {
    const { data } = await apiClient.patch(`/users/${id}/status`, { isActive });
    return data.data.user;
  },
};

export default userService;
