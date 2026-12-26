import { z } from "zod";
import { respond } from "@/lib/api";
import { payForHold } from "@/lib/bookings";
import { getDb } from "@/lib/db";

const Body = z.object({
  name: z.string().trim().min(1, "Enter your name.").max(100, "That name is too long."),
  email: z.string().trim().max(200).pipe(z.email("Enter a valid email address.")),
  outcome: z.enum(["approve", "decline"]),
});

export const POST = (req: Request, { params }: { params: Promise<{ id: string }> }) =>
  respond(async () => {
    const { status } = await payForHold(await getDb(), (await params).id, Body.parse(await req.json()));
    return { status };
  });
