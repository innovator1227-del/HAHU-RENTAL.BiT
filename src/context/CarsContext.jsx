import { createContext, useContext, useState, useEffect, useCallback } from "react";
import carService from "../services/carService";
import adminService from "../services/adminService";

const CarsContext = createContext();

export const useCars = () => useContext(CarsContext);

export const CarsProvider = ({ children }) => {
  const [cars, setCars] = useState([]);
  const [filtersMeta, setFiltersMeta] = useState({
    brands: [],
    categories: [],
    places: [],
  });
  const [publicSettings, setPublicSettings] = useState({
    defaultCurrency: "ETB",
    addonPrices: { gps: 150, insurance: 350, childSeat: 100 },
    cancellationPolicyHours: 24,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const fetchCars = useCallback(async (params = {}) => {
    setLoading(true);
    setError("");
    try {
      const { cars: fetchedCars, meta } = await carService.listCars({
        limit: 50,
        ...params,
      });
      setCars(fetchedCars || []);
      return { cars: fetchedCars || [], meta };
    } catch (err) {
      setError(err.message || "Failed to load vehicles.");
      return { cars: [], meta: null };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMetadata = useCallback(async () => {
    try {
      const [meta, settings] = await Promise.all([
        carService.getFilters(),
        adminService.getPublicSettings(),
      ]);
      if (meta) setFiltersMeta(meta);
      if (settings) setPublicSettings(settings);
    } catch {
      // Keep graceful defaults if backend is temporarily unreachable
    }
  }, []);

  useEffect(() => {
    fetchCars();
    fetchMetadata();
  }, [fetchCars, fetchMetadata]);

  const addCar = async (payload) => {
    const created = await carService.createCar(payload);
    setCars((prev) => [created, ...prev]);
    fetchMetadata();
    return created;
  };

  const editCar = async (id, payload) => {
    const updated = await carService.updateCar(id, payload);
    setCars((prev) => prev.map((c) => (c._id === id ? updated : c)));
    fetchMetadata();
    return updated;
  };

  const deleteCar = async (id, permanent = false) => {
    const result = await carService.deleteCar(id, permanent);
    setCars((prev) => prev.filter((c) => c._id !== id));
    fetchMetadata();
    return result;
  };

  return (
    <CarsContext.Provider
      value={{
        cars,
        filtersMeta,
        publicSettings,
        loading,
        error,
        fetchCars,
        fetchMetadata,
        addCar,
        editCar,
        deleteCar,
      }}
    >
      {children}
    </CarsContext.Provider>
  );
};
