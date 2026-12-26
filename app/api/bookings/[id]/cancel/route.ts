import { respond } from "@/lib/api";
import { cancelBooking } from "@/lib/bookings";
import { getDb } from "@/lib/db";

export const POST = (_req: Request, { params }: { params: Promise<{ id: string }> }) =>
  respond(async () => {
    const { status } = await cancelBooking(await getDb(), (await params).id);
    return { status };
  });
