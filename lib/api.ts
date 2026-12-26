import { NextResponse } from "next/server";
import { ZodError } from "zod";
import { BookingError } from "./bookings";

/** Turns expected failures into clear JSON errors and hides the details of unexpected ones. */
export async function respond(work: () => Promise<unknown>) {
  try {
    return NextResponse.json(await work());
  } catch (e) {
    if (e instanceof BookingError) return NextResponse.json({ error: e.message }, { status: e.status });
    if (e instanceof ZodError) return NextResponse.json({ error: e.issues[0]?.message ?? "Please check your details." }, { status: 400 });
    if (e instanceof SyntaxError) return NextResponse.json({ error: "The request wasn't valid JSON." }, { status: 400 });
    console.error(e);
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
