import apiClient from "./api";

export const adminService = {
  async getPublicStats() {
    const { data } = await apiClient.get("/admin/public/stats");
    return data.data;
  },
  async getPublicSettings() {
    const { data } = await apiClient.get("/admin/public/settings");
    return data.data;
  },
  async getDashboard() {
    const { data } = await apiClient.get("/admin/dashboard");
    return data.data;
  },
  async getSettings() {
    const { data } = await apiClient.get("/admin/settings");
    return data.data.settings;
  },
  async updateSettings(payload) {
    const { data } = await apiClient.patch("/admin/settings", payload);
    return data.data.settings;
  },
};

export default adminService;
