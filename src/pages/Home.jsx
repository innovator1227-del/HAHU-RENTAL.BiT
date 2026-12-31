import React, { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Slick from "react-slick";
import {
  Car,
  Users,
  MapPin,
  Star,
  CalendarDays,
  Search,
  Fuel,
  Gauge,
  AlertCircle,
  Loader2,
  ArrowRight,
  ShieldCheck,
  Clock,
  CreditCard,
} from "lucide-react";
import carService from "../services/carService";
import adminService from "../services/adminService";
import reviewService from "../services/reviewService";
import { resolveImageUrl } from "../services/api";
import { formatCurrency } from "../utils/format";
import Bus9 from "../assets/Bus9.png";
import Bus1 from "../assets/Bus1.png";
import Bus6 from "../assets/Bus6.png";

const Slider = Slick?.default?.default || Slick?.default || Slick;

const Home = () => {
  const navigate = useNavigate();

  const [stats, setStats] = useState(null);
  const [featuredCars, setFeaturedCars] = useState([]);
  const [popularCars, setPopularCars] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [searchForm, setSearchForm] = useState({
    place: "",
    pickupDate: "",
    returnDate: "",
  });

  useEffect(() => {
    let active = true;
    const loadHomeData = async () => {
      setLoading(true);
      setError("");
      try {
        const [publicStats, carsData, recentReviews] = await Promise.all([
          adminService.getPublicStats(),
          carService.getFeatured(6),
          reviewService.getRecentReviews(6),
        ]);
        if (!active) return;
        setStats(publicStats);
        setFeaturedCars(carsData.featured || []);
        setPopularCars(carsData.popular || []);
        setReviews(recentReviews || []);
      } catch (err) {
        if (!active) return;
        setError(err.message || "Unable to load live fleet information right now.");
      } finally {
        if (active) setLoading(false);
      }
    };

    loadHomeData();
    return () => {
      active = false;
    };
  }, []);

  const heroSlides = [
    {
      id: 1,
      img: Bus9,
      title: "Drive Across Ethiopia",
      description:
        "Find reliable, affordable, and comfortable rental cars for business trips, family travel, and city rides.",
    },
    {
      id: 2,
      img: Bus1,
      title: "Comfort, Safety & Trust",
      description:
        "Choose from Economy, SUV, Luxury, and VIP vehicles with verified availability and transparent daily pricing.",
    },
    {
      id: 3,
      img: Bus6,
      title: "Fast Online Booking",
      description:
        "Reserve your next ride in minutes with instant server-side pricing and verified Chapa online payments.",
    },
  ];

  const services = [
    {
      icon: Clock,
      title: "Daily & Long-Term Rental",
      desc: "Flexible short-term and extended rentals tailored for personal and corporate travel.",
    },
    {
      icon: ShieldCheck,
      title: "Verified Fleet & Safety",
      desc: "Every vehicle is inspected, maintained, and tracked for reliable availability.",
    },
    {
      icon: CreditCard,
      title: "Secure Chapa Payments",
      desc: "Pay online safely via Telebirr, CBE Birr, or cards with server-verified receipts.",
    },
  ];

  const sliderSettings = {
    dots: true,
    arrows: false,
    infinite: true,
    autoplay: true,
    autoplaySpeed: 4000,
    speed: 700,
    slidesToShow: 1,
    slidesToScroll: 1,
  };

  const handleQuickSearch = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchForm.place.trim()) params.set("place", searchForm.place.trim());
    if (searchForm.pickupDate) params.set("pickupDate", searchForm.pickupDate);
    if (searchForm.returnDate) params.set("returnDate", searchForm.returnDate);
    const query = params.toString();
    navigate(`/cars${query ? `?${query}` : ""}`);
  };

  const displayedVehicles = featuredCars.length > 0 ? featuredCars : popularCars;
  const currency = stats?.currency || "ETB";

  return (
    <div className="min-h-screen bg-slate-950 text-white">
      {/* TOP NAVBAR */}
      <header className="sticky top-0 z-50 bg-slate-950/90 backdrop-blur border-b border-slate-800/80 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between">
          <Link to="/" className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            HAHU <span className="text-blue-500">RENTALS</span>
          </Link>

          <div className="flex items-center gap-3">
            <Link
              to="/login"
              className="px-4 py-2 rounded-lg border border-slate-700 text-sm font-medium hover:bg-slate-800 transition"
            >
              Login
            </Link>
            <Link
              to="/register"
              className="px-4 py-2 rounded-lg bg-blue-600 text-white text-sm font-medium hover:bg-blue-700 transition"
            >
              Register
            </Link>
          </div>
        </div>
      </header>

      {/* HERO SECTION */}
      <section className="relative overflow-hidden py-10 md:py-14 bg-[radial-gradient(circle_at_top_right,_rgba(37,99,235,0.18),transparent_40%)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <Slider {...sliderSettings}>
            {heroSlides.map((slide) => (
              <div key={slide.id}>
                <div className="grid grid-cols-1 md:grid-cols-2 items-center gap-8 pb-6">
                  <div className="space-y-6 text-center md:text-left">
                    <p className="inline-flex items-center gap-2 rounded-full border border-blue-500/30 bg-blue-500/10 px-4 py-1 text-xs font-semibold uppercase tracking-widest text-blue-400">
                      Trusted Car Rental Platform
                    </p>

                    <h1 className="text-3xl sm:text-5xl font-bold text-white leading-tight">
                      {slide.title}
                    </h1>

                    <p className="text-slate-400 text-sm sm:text-base leading-7 max-w-xl mx-auto md:mx-0">
                      {slide.description}
                    </p>

                    <div className="flex flex-wrap justify-center md:justify-start items-center gap-4 text-sm">
                      <span className="inline-flex items-center gap-1.5 text-yellow-400 font-medium">
                        <Star size={16} fill="currentColor" />
                        {stats?.totalReviews > 0
                          ? `${stats.averageRating}/5 (${stats.totalReviews} reviews)`
                          : "Verified fleet & live booking"}
                      </span>
                      {stats && (
                        <span className="text-slate-400">
                          • {stats.availableCars} cars available now
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap justify-center md:justify-start gap-4">
                      <Link
                        to="/login"
                        className="inline-flex items-center gap-2 bg-blue-600 text-white px-6 py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
                      >
                        Book Your Ride <ArrowRight size={16} />
                      </Link>
                      <Link
                        to="/register"
                        className="border border-slate-700 px-6 py-3 rounded-xl font-semibold hover:bg-slate-800 transition"
                      >
                        Create Account
                      </Link>
                    </div>
                  </div>

                  <div className="flex justify-center">
                    <img
                      src={slide.img}
                      alt={slide.title}
                      className="w-full max-w-md object-contain drop-shadow-2xl"
                    />
                  </div>
                </div>
              </div>
            ))}
          </Slider>

          {/* DYNAMIC LIVE STATS */}
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center shrink-0">
                <Car size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Available Cars</p>
                <p className="text-xl font-bold">
                  {loading ? "—" : stats?.availableCars ?? 0}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-emerald-600/20 text-emerald-400 flex items-center justify-center shrink-0">
                <MapPin size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Active Locations</p>
                <p className="text-xl font-bold">
                  {loading ? "—" : stats?.locationsCount ?? 0}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-cyan-600/20 text-cyan-400 flex items-center justify-center shrink-0">
                <Users size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Registered Customers</p>
                <p className="text-xl font-bold">
                  {loading ? "—" : stats?.totalCustomers ?? 0}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-4 flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-purple-600/20 text-purple-400 flex items-center justify-center shrink-0">
                <CalendarDays size={20} />
              </div>
              <div>
                <p className="text-xs text-slate-400">Completed Trips</p>
                <p className="text-xl font-bold">
                  {loading ? "—" : stats?.completedBookings ?? 0}
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* QUICK SEARCH */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 mt-6">
        <form
          onSubmit={handleQuickSearch}
          className="bg-slate-900 border border-slate-800 rounded-2xl shadow-xl p-5 grid grid-cols-1 md:grid-cols-4 gap-4"
        >
          <div className="relative">
            <MapPin size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              list="hahu-locations"
              placeholder="Pickup Location"
              value={searchForm.place}
              onChange={(e) => setSearchForm((p) => ({ ...p, place: e.target.value }))}
              className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-10 pr-4 py-3 text-sm outline-none focus:border-blue-500"
            />
            <datalist id="hahu-locations">
              {(stats?.locations || []).map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          <input
            type="date"
            aria-label="Pickup date"
            value={searchForm.pickupDate}
            onChange={(e) => setSearchForm((p) => ({ ...p, pickupDate: e.target.value }))}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
          />

          <input
            type="date"
            aria-label="Return date"
            value={searchForm.returnDate}
            min={searchForm.pickupDate || undefined}
            onChange={(e) => setSearchForm((p) => ({ ...p, returnDate: e.target.value }))}
            className="w-full bg-slate-950 border border-slate-700 rounded-xl px-4 py-3 text-sm outline-none focus:border-blue-500"
          />

          <button
            type="submit"
            className="flex items-center justify-center gap-2 bg-blue-600 text-white rounded-xl px-6 py-3 font-semibold text-sm hover:bg-blue-700 transition"
          >
            <Search size={16} /> Search Cars
          </button>
        </form>
      </section>

      {/* ERROR BANNER */}
      {error && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-10">
          <div className="flex items-center gap-3 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-4 text-sm text-amber-200">
            <AlertCircle size={18} className="shrink-0" />
            <span>{error} Make sure the backend server and MongoDB database are running.</span>
          </div>
        </section>
      )}

      {/* CATEGORIES FROM DATABASE */}
      {stats?.categories?.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
          <h2 className="text-2xl sm:text-3xl font-bold mb-6">Browse by Category</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {stats.categories.map((cat) => (
              <Link
                key={cat.name}
                to={`/login`}
                className="rounded-2xl border border-slate-800 bg-slate-900 p-4 hover:border-blue-500/50 hover:bg-slate-800/80 transition text-center"
              >
                <p className="font-semibold text-white">{cat.name}</p>
                <p className="text-xs text-slate-400 mt-1">{cat.count} vehicles</p>
                <p className="text-xs text-blue-400 mt-2">
                  From {formatCurrency(cat.minPrice, currency)}/day
                </p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* FEATURED & POPULAR CARS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
          <div>
            <h2 className="text-2xl sm:text-3xl font-bold">
              {featuredCars.length > 0 ? "Featured Vehicles" : "Available Fleet"}
            </h2>
            <p className="text-sm text-slate-400 mt-1">
              Live vehicles directly from our database
            </p>
          </div>
          <Link
            to="/login"
            className="text-sm font-medium text-blue-400 hover:text-blue-300 inline-flex items-center gap-1"
          >
            View all cars <ArrowRight size={15} />
          </Link>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-16 text-slate-400 gap-3">
            <Loader2 className="animate-spin" size={20} /> Loading vehicles...
          </div>
        ) : displayedVehicles.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-10 text-center text-slate-400">
            <Car size={36} className="mx-auto mb-3 text-slate-600" />
            <p className="font-medium text-white">No vehicles published yet</p>
            <p className="text-sm mt-1">
              Administrators can add vehicles or run the database seed script to populate the fleet.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedVehicles.map((car) => (
              <div
                key={car._id}
                className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden hover:border-blue-500/40 hover:shadow-xl transition flex flex-col"
              >
                <div className="relative h-48 bg-slate-800">
                  {car.image ? (
                    <img
                      src={resolveImageUrl(car.image)}
                      alt={car.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-slate-600">
                      <Car size={40} />
                    </div>
                  )}
                  <span className="absolute top-3 left-3 rounded-full bg-slate-950/80 backdrop-blur px-3 py-1 text-xs font-medium text-blue-300 border border-white/10">
                    {car.category}
                  </span>
                  {car.isFeatured && (
                    <span className="absolute top-3 right-3 rounded-full bg-amber-500/90 px-2.5 py-1 text-xs font-semibold text-slate-950">
                      Featured
                    </span>
                  )}
                </div>

                <div className="p-5 flex flex-col flex-1">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-lg font-bold text-white">{car.name}</h3>
                      <p className="text-xs text-slate-400 mt-0.5 flex items-center gap-1">
                        <MapPin size={12} /> {car.place} • {car.brand}
                      </p>
                    </div>
                    {car.reviewCount > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs text-yellow-400 font-medium">
                        <Star size={12} fill="currentColor" /> {car.averageRating}
                      </span>
                    )}
                  </div>

                  <p className="text-sm text-slate-400 mt-3 line-clamp-2 flex-1">
                    {car.description}
                  </p>

                  <div className="flex items-center gap-4 mt-4 text-xs text-slate-400">
                    <span className="flex items-center gap-1">
                      <Gauge size={13} /> {car.transmission}
                    </span>
                    <span className="flex items-center gap-1">
                      <Fuel size={13} /> {car.fuelType}
                    </span>
                    <span>{car.seats} seats</span>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800 flex items-center justify-between">
                    <div>
                      <p className="text-blue-400 font-bold text-lg">
                        {formatCurrency(car.pricePerDay, car.currency || currency)}
                      </p>
                      <p className="text-xs text-slate-500">per day</p>
                    </div>
                    <Link
                      to="/login"
                      className="rounded-xl bg-blue-600 hover:bg-blue-700 px-4 py-2 text-sm font-semibold transition"
                    >
                      Book Now
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* POPULAR BRANDS */}
      {stats?.brands?.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
          <h2 className="text-xl font-bold mb-4 text-slate-200">Popular Brands in Our Fleet</h2>
          <div className="flex flex-wrap gap-3">
            {stats.brands.map((brand) => (
              <span
                key={brand.name}
                className="rounded-full border border-slate-700 bg-slate-900 px-4 py-2 text-sm text-slate-200"
              >
                {brand.name} <span className="text-slate-500 ml-1">({brand.count})</span>
              </span>
            ))}
          </div>
        </section>
      )}

      {/* SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16">
        <h2 className="text-2xl sm:text-3xl font-bold mb-8">Why Choose HAHU Rentals</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {services.map((service) => {
            const Icon = service.icon;
            return (
              <div
                key={service.title}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 hover:border-blue-500/30 transition"
              >
                <div className="h-11 w-11 rounded-xl bg-blue-600/20 text-blue-400 flex items-center justify-center mb-4">
                  <Icon size={22} />
                </div>
                <h3 className="text-lg font-semibold text-white mb-2">{service.title}</h3>
                <p className="text-sm text-slate-400 leading-6">{service.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* CUSTOMER REVIEWS (DYNAMIC) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 mt-16 mb-16">
        <h2 className="text-2xl sm:text-3xl font-bold mb-8">Customer Reviews</h2>
        {reviews.length === 0 ? (
          <div className="rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center text-sm text-slate-400">
            No customer reviews yet. Be the first to review a vehicle after your trip!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {reviews.map((review) => (
              <div
                key={review._id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6"
              >
                <div className="flex items-center gap-1 text-yellow-400 mb-3">
                  {Array.from({ length: review.rating }).map((_, i) => (
                    <Star key={i} size={14} fill="currentColor" />
                  ))}
                </div>
                <p className="text-sm text-slate-300 leading-6 mb-4">"{review.comment}"</p>
                <div className="text-xs text-slate-400">
                  <span className="font-semibold text-white">
                    {review.user?.fullName || "Customer"}
                  </span>
                  {review.car?.name && <span> • {review.car.name}</span>}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <footer className="border-t border-slate-800 bg-slate-950 text-slate-500 text-center py-8 text-sm">
        © {new Date().getFullYear()} HAHU Rentals. All rights reserved.
      </footer>
    </div>
  );
};

export default Home;
