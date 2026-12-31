import bookingService from "../services/bookingService.js";
import ApiResponse from "../utils/ApiResponse.js";
import asyncHandler from "../utils/asyncHandler.js";

export const checkAvailability = asyncHandler(async (req, res) => {
  const { carId, pickupDate, returnDate } = req.query;
  const result = await bookingService.checkAvailability(carId, pickupDate, returnDate);
  return new ApiResponse(200, result, "Availability checked.").send(res);
});

export const createBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.createBooking(req.user, req.body);
  return new ApiResponse(201, { booking }, "Booking created successfully.").send(res);
});

export const getMyBookings = asyncHandler(async (req, res) => {
  const { bookings, meta } = await bookingService.listUserBookings(req.user._id, req.query);
  return new ApiResponse(200, { bookings }, "Bookings retrieved.", meta).send(res);
});

export const getAllBookings = asyncHandler(async (req, res) => {
  const { bookings, meta } = await bookingService.listAllBookings(req.query);
  return new ApiResponse(200, { bookings }, "All bookings retrieved.", meta).send(res);
});

export const getBookingById = asyncHandler(async (req, res) => {
  const booking = await bookingService.getBookingById(req.params.id, req.user);
  return new ApiResponse(200, { booking }, "Booking details retrieved.").send(res);
});

export const cancelBooking = asyncHandler(async (req, res) => {
  const booking = await bookingService.cancelBooking(
    req.params.id,
    req.user,
    req.body?.reason
  );
  return new ApiResponse(200, { booking }, "Booking cancelled successfully.").send(res);
});

export const updateBookingStatus = asyncHandler(async (req, res) => {
  const booking = await bookingService.updateBookingStatus(
    req.params.id,
    req.body.status,
    req.user,
    req.body.reason
  );
  return new ApiResponse(200, { booking }, `Booking status updated to ${booking.status}.`).send(res);
});
