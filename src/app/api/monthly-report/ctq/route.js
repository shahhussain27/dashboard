import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import CTQReport from "@/models/CTQReport";

export async function PUT(req) {
  try {
    await connectDB();

    const body = await req.json();
    const { month, unit } = body;

    if (!month) {
      return NextResponse.json(
        { error: "Month field is required." },
        { status: 400 }
      );
    }

    const updatedFields = {
      totalOperatorsRequired: body.totalOperatorsRequired,
      bufferManpowerRequired: body.bufferManpowerRequired,
      L1Required: body.L1Required,
      L2Required: body.L2Required,
      L3Required: body.L3Required,
      L4Required: body.L4Required,
      totalCTQStations: body.totalCTQStations,
    };

    const updatedReport = await CTQReport.findOneAndUpdate(
      { month, unit },
      { $set: updatedFields },
      { new: true }
    );

    if (!updatedReport) {
      return NextResponse.json(
        { error: `No monthly report found for month: ${month}` },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Monthly report updated successfully", data: updatedReport },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
