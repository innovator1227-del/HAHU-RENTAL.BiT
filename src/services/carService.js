import apiClient from "./api";

export const carService = {
  async listCars(params = {}) {
    const { data } = await apiClient.get("/cars", { params });
    return { cars: data.data.cars, meta: data.meta };
  },
  async getFeatured(limit = 6) {
    const { data } = await apiClient.get("/cars/featured", { params: { limit } });
    return data.data;
  },
  async getFilters() {
    const { data } = await apiClient.get("/cars/filters");
    return data.data;
  },
  async getCarById(id) {
    const { data } = await apiClient.get(`/cars/${id}`);
    return data.data.car;
  },
  async createCar(payload) {
    const isFormData = payload instanceof FormData;
    const { data } = await apiClient.post("/cars", payload, {
      headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
    });
    return data.data.car;
  },
  async updateCar(id, payload) {
    const isFormData = payload instanceof FormData;
    const { data } = await apiClient.put(`/cars/${id}`, payload, {
      headers: isFormData ? { "Content-Type": "multipart/form-data" } : undefined,
    });
    return data.data.car;
  },
  async deleteCar(id, permanent = false) {
    const { data } = await apiClient.delete(`/cars/${id}`, {
      params: permanent ? { permanent: "true" } : undefined,
    });
    return data.data;
  },
  async uploadImages(id, formData) {
    const { data } = await apiClient.post(`/cars/${id}/images`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return data.data;
  },
  async removeImage(id, imageUrl) {
    const { data } = await apiClient.delete(`/cars/${id}/images`, {
      data: { imageUrl },
    });
    return data.data.car;
  },
};

export default carService;
