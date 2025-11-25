import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import DailyEntry from "@/models/DailyEntry";

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const unit = searchParams.get("unit");
    const empId = searchParams.get("empId");

    let filter = {};
    if (unit) filter.unit = unit;
    if (empId) filter.empId = empId;

    const entries = await DailyEntry.find(filter).sort({ createdAt: -1 });

    return NextResponse.json(entries, { status: 200 });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
