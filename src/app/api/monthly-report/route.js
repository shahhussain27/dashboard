import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import MonthlyReport from "@/models/MonthlyReport";

// --------------------------------------------
// GET MONTHLY REPORT (by month)
// --------------------------------------------
export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const month = searchParams.get("month");

    if (!month) {
      return NextResponse.json(
        { error: "Month query param is required, e.g. ?month=2025-10" },
        { status: 400 }
      );
    }

    const report = await MonthlyReport.findOne({ month });

    if (!report) {
      return NextResponse.json(
        { error: `No monthly report found for month: ${month}` },
        { status: 404 }
      );
    }

    return NextResponse.json(report, { status: 200 });

  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}


// --------------------------------------------
// UPDATE MONTHLY REPORT (admin editable fields)
// --------------------------------------------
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
      FTERequired: body.FTERequired,
      L1Required: body.L1Required,
      L2Required: body.L2Required,
      L3Required: body.L3Required,
      L4Required: body.L4Required,
    };


    const updatedReport = await MonthlyReport.findOneAndUpdate(
      // { month },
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
