import { HttpError, handleError, json, listBookings, requireAdmin, setStatus, type BookingStatus } from "../../server/bookings.js";

/** Hotel staff: list bookings. Requires `Authorization: Bearer <ADMIN_PASSWORD>`. */
export async function GET(request: Request) {
  try {
    requireAdmin(request);
    return json({ bookings: await listBookings() });
  } catch (e) {
    return handleError(e);
  }
}

/** Hotel staff: confirm or cancel a booking. Body: { ref, status }. */
export async function PATCH(request: Request) {
  try {
    requireAdmin(request);
    const body = (await request.json().catch(() => ({}))) as { ref?: string; status?: string };
    const statuses: BookingStatus[] = ["pending", "confirmed", "cancelled"];
    if (!body.ref || !statuses.includes(body.status as BookingStatus)) throw new HttpError(400, "Send a booking ref and a valid status.");
    return json({ booking: await setStatus(body.ref, body.status as BookingStatus) });
  } catch (e) {
    return handleError(e);
  }
}
