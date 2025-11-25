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

    const LEVELS = ["LEVEL-01", "LEVEL-02", "LEVEL-03", "LEVEL-04", "FTE"];
    const UNITS = ["Unit 1", "Unit 2", "Unit 3", "Unit 4"];

    // -----------------------------------------
    // BUILD DATE FILTER FOR AGGREGATION
    // -----------------------------------------
    let matchStage = {};

    if (month) {
      matchStage.monthKey = month;
    }

    if (start && end) {
      matchStage.monthKey = { $gte: start, $lte: end };
    }

    if (unit && unit !== "ALL") {
      matchStage.unit = unit;
    }

    if (level) {
      matchStage.designation = level.toUpperCase();
    }

    // -----------------------------------------
    // MAIN AGGREGATION
    // -----------------------------------------
    let data = await Employee.aggregate([
      // Convert DD-MM-YYYY → proper date → extract YYYY-MM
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

      // Group by month
      {
        $group: {
          _id: "$monthKey",
          employees: { $push: "$$ROOT" },
          totalEmployees: { $sum: 1 },
          levelCounts: {
            $sum: {
              $cond: [{ $in: [{ $toUpper: "$designation" }, LEVELS] }, 1, 0],
            },
          },
        },
      },

      {
        $lookup: {
          from: "monthlyreports",
          let: { monthId: "$_id", currentUnit: unit }, // Pass 'unit' query param as variable
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    { $eq: ["$month", "$$monthId"] },
                    {
                      $cond: [
                        "$$currentUnit",
                        { $eq: ["$unit", "$$currentUnit"] }, // Filter by unit
                        true, // No unit filter applied if 'unit' is not provided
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

      // Sort by month
      { $sort: { _id: 1 } },
    ]);

    console.log(data);

    if (!data.length) {
      return NextResponse.json({
        manpowerAvailabilityTrendData: [],
        bufferManpowerAvailability: [],
        attritionRateTrend: [],
        month: month || null,
        totalOperators: 0,
        levelCounts: {},
        managementRequired: null,
      });
    }

    //extract available years
    const years = data.map((d) => Number(d._id.split("-")[0]));

    // // find latest year
    const latestYear = Math.max(...years);
    //filter months to only that year
    data = data.filter((d) => d._id.startsWith(String(latestYear)));

    // -----------------------------------------
    // BUILD TRENDS
    // -----------------------------------------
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

      const required = row?.report?.totalOperatorsRequired || 0;
      const available = row.levelCounts;

      manpowerTrend.push({
        name: monthName,
        uv: available,
        pv: required,
      });

      let trend = available - required;

      bufferTrend.push({
        name: monthName,
        buffer: trend <= 0 ? 0 : trend,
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

      // ABSENTISM
      let totalPresent = row.employees.reduce(
        (s, e) => s + (e.present || 0),
        0
      );
      let totalAbsent = row.employees.reduce((s, e) => s + (e.absent || 0), 0);

      let absentism = 0;
      if (totalPresent + totalAbsent > 0) {
        absentism = Number(
          ((totalAbsent / (totalPresent + totalAbsent)) * 100).toFixed(2)
        );
      }

      absentismTrend.push({
        name: monthName,
        absentism: absentism,
      });
    }

    // Latest/selected month
    const activeMonth = month || data[data.length - 1]._id;

    const latestRow = data.find((d) => d._id === activeMonth);

    const levelCounts = {};

    LEVELS.forEach((lvl) => {
      levelCounts[lvl] = latestRow.employees.filter(
        (e) => e.designation?.toUpperCase() === lvl
      ).length;
    });

    return NextResponse.json({
      month: activeMonth,
      totalOperators: latestRow.levelCounts,
      levelCounts,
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
