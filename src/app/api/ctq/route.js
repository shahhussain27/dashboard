import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import Employee from "@/models/Employee";
import MonthlyReport from "@/models/MonthlyReport";

export async function GET(req) {
  try {
    await connectDB();

    const { searchParams } = new URL(req.url);
    const start = searchParams.get("start");
    const end = searchParams.get("end");
    const month = searchParams.get("month");
    const unit = searchParams.get("unit");
    const level = searchParams.get("level");

    // LEVEL MAPPING
    const LEVELS = ["L", "LEVEL-01", "LEVEL-02", "LEVEL-03", "LEVEL-04"];

    let matchStage = {};

    if (month) matchStage.monthKey = month;

    if (start && end) matchStage.monthKey = { $gte: start, $lte: end };

    if (unit) matchStage.unit = unit;

    if (level) matchStage.designation = level.toUpperCase();

    // --------------------------
    // MAIN AGGREGATION
    // --------------------------
    let data = await Employee.aggregate([
      {
        $addFields: {
          parsedDate: {
            $dateFromString: {
              dateString: {
                $concat: [
                  { $arrayElemAt: [{ $split: ["$start_date", "-"] }, 2] },
                  "-",
                  {
                    $substr: [
                      { $arrayElemAt: [{ $split: ["$start_date", "-"] }, 1] },
                      0,
                      2,
                    ],
                  },
                  "-01",
                ],
              },
            },
          },
        },
      },
      {
        $addFields: {
          monthKey: {
            $dateToString: { format: "%Y-%m", date: "$parsedDate" },
          },
        },
      },
      { $match: matchStage },
      {
        $match: {
          designation: { $ne: "LEVEL-01"  },
        },
      },
      {
        $group: {
          _id: "$monthKey",
          employees: { $push: "$$ROOT" },
          totalEmployees: { $sum: 1 },
        },
      },
      {
        $lookup: {
          from: "ctqreports",
          let: { monthId: "$_id", currentUnit: unit },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$month", "$$monthId"] },
                    {
                      $cond: [
                        "$$currentUnit",
                        { $eq: ["$unit", "$$currentUnit"] },
                        true,
                      ],
                    },
                  ],
                },
              },
            },
            { $limit: 1 },
          ],
          as: "report",
        },
      },
      { $unwind: { path: "$report", preserveNullAndEmptyArrays: true } },
      { $sort: { _id: 1 } },
    ]);

    if (!data.length) {
      return NextResponse.json({
        manpowerAvailabilityTrendData: [],
        bufferManpowerAvailability: [],
        attritionRateTrend: [],
        absentismTrend: [],
        month: month || null,
        totalOperators: 0,
        levelCounts: {},
        managementRequired: null,
      });
    }

    // Keep only latest year
    const years = data.map((d) => Number(d._id.split("-")[0]));
    const latestYear = Math.max(...years);

    data = data.filter((d) => d._id.startsWith(String(latestYear)));

    let manpowerTrend = [];
    let bufferTrend = [];
    let attritionTrend = [];
    let absentismTrend = [];

    for (let i = 0; i < data.length; i++) {
      const row = data[i];

      const monthName = new Date(row._id + "-01").toLocaleString("en-US", {
        month: "short",
        year: "numeric",
      });

      // ------------------------------
      // COUNT LEVELS (RAW)
      // ------------------------------
      let rawLevelCount = {};
      LEVELS.forEach((lvl) => {
        rawLevelCount[lvl] = row.employees.filter(
          (e) => e.designation?.toUpperCase() === lvl
        ).length;
      });

      // ---------------------------------------------
      // CTQ RULE → FORCE Level-01 = 0
      // ---------------------------------------------
      rawLevelCount["LEVEL-01"] = 0;

      const required = row?.report?.totalOperatorsRequired || 0;
      const available = Object.values(rawLevelCount).reduce((a, b) => a + b, 0);

      manpowerTrend.push({
        name: monthName,
        uv: available,
        pv: required,
      });

      bufferTrend.push({
        name: monthName,
        buffer: available - required > 0 ? available - required : 0,
      });

      // Attrition
      if (i > 0) {
        const prev = new Set(data[i - 1].employees.map((e) => e.gp_no));
        const curr = new Set(row.employees.map((e) => e.gp_no));

        let left = 0;
        for (const gp of prev) if (!curr.has(gp)) left++;

        const avg = (data[i - 1].totalEmployees + row.totalEmployees) / 2 || 1;

        const rate = Number(((left / avg) * 100).toFixed(2));

        attritionTrend.push({
          name: monthName,
          attrition: rate,
        });
      }

      let totalPresent = row.employees.reduce(
        (s, e) => s + (e.present || 0),
        0
      );

      let totalAbsent = row.employees.reduce((s, e) => s + (e.absent || 0), 0);

      let absentism =
        totalPresent + totalAbsent > 0
          ? Number(
              ((totalAbsent / (totalPresent + totalAbsent)) * 100).toFixed(2)
            )
          : 0;

      absentismTrend.push({
        name: monthName,
        absentism,
      });

      row._levelCounts = rawLevelCount;
    }

    const activeMonth = month || data[data.length - 1]._id;
    const latestRow = data.find((d) => d._id === activeMonth);

    const levelCounts = {};

    LEVELS.forEach((lvl) => {
      levelCounts[lvl] = latestRow.employees.filter(
        (e) => e.designation?.toUpperCase() === lvl
      ).length;
    });

    let totalOperators = levelCounts["LEVEL-02"] + levelCounts["LEVEL-03"] + levelCounts["LEVEL-04"]

    return NextResponse.json({
      month: activeMonth,
      totalOperators: totalOperators,
      levelCounts: latestRow._levelCounts, // CTQ final output
      managementRequired: latestRow.report || null,
      manpowerAvailabilityTrendData: manpowerTrend,
      bufferManpowerAvailability: bufferTrend,
      attritionRateTrend: attritionTrend,
      absentismTrend: absentismTrend,
    });
  } catch (err) {
    return NextResponse.json({ error: err.message });
  }
}
