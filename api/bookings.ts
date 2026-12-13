import { createBooking, handleError, json, parseBookingInput } from "../server/bookings.js";

/** Guest booking: validates, prices on the server, stores, and returns the booking reference. */
export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    const input = parseBookingInput(body);
    const booking = await createBooking(input);
    return json({ booking: { ref: booking.ref, status: booking.status, roomName: booking.roomName, rooms: booking.rooms, checkIn: booking.checkIn, checkOut: booking.checkOut, nights: booking.nights, guests: booking.guests, rate: booking.rate, total: booking.total, name: booking.name } }, 201);
  } catch (e) {
    return handleError(e);
  }
}
