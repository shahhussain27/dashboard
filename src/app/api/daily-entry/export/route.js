import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import DailyEntry from "@/models/DailyEntry";
import * as XLSX from "xlsx";

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const start = searchParams.get("start");
    const end = searchParams.get("end");

    const filter = {};

    if (start && end) {
      filter.date = { $gte: start, $lte: end };
    }

    const data = await DailyEntry.find(filter).lean();

    const formatted = data.map((d) => ({
      Date: d.date,
      EmployeeID: d.empId,
      SkillLevel: d.skillLevel,
      Unit: d.unit,
      Source: d.source,
      Type: d.type,
    }));

    const ws = XLSX.utils.json_to_sheet(formatted);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Daily_Entries");

    const excelBuffer = XLSX.write(wb, {
      type: "buffer",
      bookType: "xlsx",
    });

    return new NextResponse(excelBuffer, {
      status: 200,
      headers: {
        "Content-Disposition": "attachment; filename=daily-entry.xlsx",
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
