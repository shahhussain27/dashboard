import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import MonthlyReport from "@/models/MonthlyReport";
import CTQReport from "@/models/CTQReport";

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const type = searchParams.get("type") || "all";

    const skip = (page - 1) * limit;

    let monthly = [];
    let ctq = [];
    let totalCount = 0;

    if (type === "all" || type === "monthly") {
      monthly = await MonthlyReport.find()
        .sort({ month: 1 })
        .skip(skip)
        .limit(limit);

      totalCount = await MonthlyReport.countDocuments();
    }

    if (type === "all" || type === "ctq") {
      ctq = await CTQReport.find()
        .sort({ month: 1 })
        .skip(skip)
        .limit(limit);

      totalCount += await CTQReport.countDocuments();
    }

    return NextResponse.json(
      {
        reports: monthly,
        ctqReports: ctq,
        total: totalCount,
        page,
        limit,
      },
      { status: 200 }
    );
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
