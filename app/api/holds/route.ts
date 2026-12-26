import { z } from "zod";
import { respond } from "@/lib/api";
import { createHold } from "@/lib/bookings";
import { getDb } from "@/lib/db";

const Body = z.object({ slug: z.string(), checkIn: z.string(), checkOut: z.string(), guests: z.number().int() });

export const POST = (req: Request) =>
  respond(async () => {
    const { id } = await createHold(await getDb(), Body.parse(await req.json()));
    return { id };
  });
