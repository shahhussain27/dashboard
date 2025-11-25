import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import DailyEntry from "@/models/DailyEntry";

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    const required = ["date", "empId", "skillLevel", "unit", "source", "type"];
    for (let f of required) {
      if (!body[f]) return NextResponse.json({ error: `${f} missing` }, { status: 400 });
    }

    const entry = await DailyEntry.create(body);

    return NextResponse.json({ success: true, entry }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
