import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Employee from "@/models/Employee";
import MonthlyReport from "@/models/MonthlyReport";
import CTQReport from "@/models/CTQReport";

function parseMonthKey(start_date) {
  if (!start_date) throw new Error("start_date is required");

  // start_date format: "26-08-2025"
  const [day, month, year] = start_date.split("-").map(Number);

  if (!month || !year) throw new Error("Invalid start_date format");

  return `${year}-${String(month).padStart(2, "0")}`;
}

export async function POST(req) {
  try {
    await connectDB();

    const data = await req.json();
    if (!Array.isArray(data) || data.length === 0) {
      return NextResponse.json(
        { error: "Invalid input data" },
        { status: 400 }
      );
    }

    const first = data[0];

    if (!first.start_date || !first.end_date) {
      return NextResponse.json(
        { error: "start_date and end_date are required for each upload" },
        { status: 400 }
      );
    }

    const monthKey = parseMonthKey(first.start_date);
    const unit = first.unit?.trim();

    if (!unit) {
      return NextResponse.json({ error: "Unit is required" }, { status: 400 });
    }

    const exists = await MonthlyReport.findOne({
      month: monthKey,
      unit: unit,
    });

    if (exists) {
      return NextResponse.json(
        {
          error: `Data for month ${monthKey} and unit '${unit}' already exists.`,
          month: monthKey,
          unit: unit,
        },
        { status: 400 }
      );
    }

    // Save all employee rows
    const employees = await Employee.insertMany(data);

    // Save monthly report metadata
    const report = await MonthlyReport.create({
      month: monthKey,
      unit: unit,
      start_date: first.start_date,
      end_date: first.end_date,
    });

    const ctqReport = await CTQReport.create({
      month: monthKey,
      unit: unit,
      start_date: first.start_date,
      end_date: first.end_date,
      totalCTQStations: 0,
    });

    return NextResponse.json(
      { message: "Saved successfully", employees, report, ctqReport },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
