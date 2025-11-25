"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuList,
  NavigationMenuTrigger,
  NavigationMenuViewport,
} from "@/components/ui/navigation-menu"
import * as XLSX from "xlsx";

/* ---------- Generic helpers ---------- */

const sheetToGrid = (sheet) => {
  const range = XLSX.utils.decode_range(sheet["!ref"]);
  const grid = [];

  for (let R = range.s.r; R <= range.e.r; R++) {
    const row = [];
    for (let C = range.s.c; C <= range.e.c; C++) {
      const addr = XLSX.utils.encode_cell({ r: R, c: C });
      row.push(sheet[addr]?.v ?? "");
    }
    grid.push(row);
  }

  console.log("GRID (first 40 rows):", grid.slice(0, 40));
  return grid;
};

const findRowIndexByIncludes = (grid, text) => {
  const lower = text.toLowerCase();
  return grid.findIndex((row) =>
    row.some((v) => String(v).toLowerCase().includes(lower))
  );
};

const findAllCellMatches = (grid, predicate) => {
  const matches = [];
  for (let r = 0; r < grid.length; r++) {
    for (let c = 0; c < grid[r].length; c++) {
      if (predicate(grid[r][c], r, c)) {
        matches.push({ r, c, value: grid[r][c] });
      }
    }
  }
  return matches;
};

const isGPNumber = (value) => {
  if (!value) return false;
  return (
    /^mmft/i.test(String(value).trim()) ||
    /^mmm/i.test(String(value).trim()) ||
    /^pu00/i.test(String(value).trim())
  );
};

const formatDate = ({ day, month, year }) => {
  return `${String(day).padStart(2, "0")}-${String(month).padStart(
    2,
    "0"
  )}-${year}`;
};

const extractStartEndDates = (row) => {
  const text = row.map((v) => String(v)).join(" ");

  // Matches 26/10/2025 and 25/11/2025
  const regex = /(\d{2})\/(\d{2})\/(\d{4}).*?(\d{2})\/(\d{2})\/(\d{4})/;
  const m = text.match(regex);

  if (!m) return null;

  const start = {
    day: Number(m[1]),
    month: Number(m[2]),
    year: Number(m[3]),
  };

  const end = {
    day: Number(m[4]),
    month: Number(m[5]),
    year: Number(m[6]),
  };

  return { start, end };
};

const getDateKey = (day, start, end) => {
  let month = start.month;
  let year = start.year;

  // If day < start day → move to next month
  if (day < start.day) {
    month = end.month;
    year = end.year;
  }

  return `${String(day).padStart(2, "0")}_${String(month).padStart(
    2,
    "0"
  )}_${year}`;
};

const parseNumberFromRow = (row, label) => {
  const text = row.map((v) => String(v)).join(" ");
  const regex = new RegExp(label + "\\s+(-?\\d+(?:\\.\\d+)?)", "i");
  const m = text.match(regex);
  return m ? Number(m[1]) : 0;
};

const parseDesignationFromRow = (row) => {
  const text = row.map((v) => String(v)).join(" ");
  const m = text.match(/Designation\s+([A-Za-z0-9]+)/i);
  return m ? m[1] : "";
};

/* ---------- Main component ---------- */

export default function Topbar() {
  const [body, setBody] = useState({});
  const [user, setUser] = useState(null);
  const [showProgress, setShowProgress] = useState(false);
  const [showError, setShowError] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const router = useRouter();

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onload = (evt) => {
      const workbook = XLSX.read(evt.target.result, { type: "array" });
      const sheet = workbook.Sheets[workbook.SheetNames[0]];
      const grid = sheetToGrid(sheet);

      /* ---------- 1) Global meta: location, unit, year ---------- */

      // Performance row → year
      const perfRowIndex = findRowIndexByIncludes(
        grid,
        "Performance Register from"
      );

      let startDate = null;
      let endDate = null;

      if (perfRowIndex !== -1) {
        const dates = extractStartEndDates(grid[perfRowIndex]);
        if (dates) {
          startDate = dates.start;
          endDate = dates.end;
        }
      }

      const formattedStartDate = startDate ? formatDate(startDate) : null;
      const formattedEndDate = endDate ? formatDate(endDate) : null;

      // Location
      let location = "";
      const locRowIndex = findRowIndexByIncludes(grid, "Location");
      if (locRowIndex !== -1) {
        const row = grid[locRowIndex];
        const labelCol = row.findIndex((v) =>
          String(v).toLowerCase().includes("location")
        );
        if (labelCol !== -1) {
          // first non-empty after label
          for (let c = labelCol + 1; c < row.length; c++) {
            if (row[c] !== "") {
              location = String(row[c]).trim();
              break;
            }
          }
        }
      }

      // Unit / UnitName
      let parts = location.split(" ");
      let unit = "";
      let unitName = "";

      let unitOutput = `Unit ${parts[1] ?? ""}`;
      let unitNameOutput = parts[0];

      unit = unitOutput;
      unitName = unitNameOutput;

      /* ---------- 2) Date row detection ---------- */

      const dateRowIndex = grid.findIndex((row) => {
        const numericCells = row.filter(
          (v) =>
            v !== "" &&
            !Number.isNaN(Number(v)) &&
            Number(v) >= 1 &&
            Number(v) <= 31
        );
        return numericCells.length >= 10; // enough days in a row
      });

      if (dateRowIndex === -1) {
        console.error("Could not find date row");
        return;
      }

      const dateRow = grid[dateRowIndex];

      // Map: column index → day number
      const dateCols = [];
      for (let c = 0; c < dateRow.length; c++) {
        const v = dateRow[c];
        if (!Number.isNaN(Number(v)) && Number(v) >= 1 && Number(v) <= 31) {
          dateCols.push({ c, day: Number(v) });
        }
      }

      /* ---------- 3) Find all GP rows ---------- */
      const gpCells = findAllCellMatches(grid, (value) => isGPNumber(value));
      console.log("GP CELLS:", gpCells);

      const employees = [];

      for (const gp of gpCells) {
        const gpRow = gp.r;
        const gpCol = gp.c;
        const raw = String(gp.value);
        const [gp_noRaw, nameRaw] = raw.split(",");
        const gp_no = gp_noRaw?.trim() ?? "";
        const name = nameRaw?.trim() ?? "";

        /* --- 3A) Find summary row (Present, Holiday, etc.) near this block --- */

        let summaryRow = null;
        for (
          let r = Math.max(0, gpRow - 3);
          r <= Math.min(grid.length - 1, gpRow + 5);
          r++
        ) {
          const rowText = grid[r]
            .map((v) => String(v))
            .join(" ")
            .toLowerCase();
          if (rowText.includes("present") && rowText.includes("absent")) {
            summaryRow = grid[r];
            break;
          }
        }

        const present = summaryRow
          ? parseNumberFromRow(summaryRow, "Present")
          : 0;
        const holiday = summaryRow
          ? parseNumberFromRow(summaryRow, "Holiday")
          : 0;
        const w_off = summaryRow ? parseNumberFromRow(summaryRow, "W. Off") : 0;
        const absent = summaryRow
          ? parseNumberFromRow(summaryRow, "Absent")
          : 0;
        const leave = summaryRow ? parseNumberFromRow(summaryRow, "Leave") : 0;
        const hour_work = summaryRow
          ? parseNumberFromRow(summaryRow, "Hour Work")
          : 0;
        const ot = summaryRow ? parseNumberFromRow(summaryRow, "OT") : 0;
        const designation = summaryRow
          ? parseDesignationFromRow(summaryRow)
          : "";

        /* --- 3B) Local contractor/area/section/ sub-section rows --- */

        // Look a few rows below GP row for "Contractor Name"
        let contractor_name = "";
        let area = "";
        let section = "";
        let sub_section = "";
        let designationFinal = designation;

        for (let r = gpRow; r <= Math.min(grid.length - 1, gpRow + 6); r++) {
          const row = grid[r];
          const rowText = row
            .map((v) => String(v))
            .join(" ")
            .toLowerCase();

          if (rowText.includes("contractor name")) {
            // contractor_name = first non-empty after "Contractor Name"
            const idx = row.findIndex((v) =>
              String(v).toLowerCase().includes("contractor name")
            );
            for (let c = idx + 1; c < row.length; c++) {
              if (row[c] && String(row[c]).trim() !== "") {
                contractor_name = String(row[c]).trim();
                break;
              }
            }
          }

          if (rowText.includes("area")) {
            const idx = row.findIndex((v) =>
              String(v).toLowerCase().includes("area")
            );
            for (let c = idx + 1; c < row.length; c++) {
              if (row[c] && String(row[c]).trim() !== "") {
                area = String(row[c]).trim();
                break;
              }
            }
          }

          if (rowText.includes("section")) {
            const idx = row.findIndex(
              (v) =>
                String(v).toLowerCase().includes("section") &&
                !String(v).toLowerCase().includes("sub section")
            );
            if (idx !== -1) {
              for (let c = idx + 1; c < row.length; c++) {
                if (row[c] && String(row[c]).trim() !== "") {
                  section = String(row[c]).trim();
                  break;
                }
              }
            }
          }

          if (rowText.includes("sub section")) {
            const idx = row.findIndex((v) =>
              String(v).toLowerCase().includes("sub section")
            );
            if (idx !== -1) {
              for (let c = idx + 1; c < row.length; c++) {
                if (row[c] && String(row[c]).trim() !== "") {
                  sub_section = String(row[c]).trim();
                  break;
                }
              }
            }
          }

          if (rowText.includes("designation")) {
            const idx = row.findIndex((v) =>
              String(v).toLowerCase().includes("designation")
            );
            for (let c = idx + 1; c < row.length; c++) {
              if (row[c] && String(row[c]).trim() !== "") {
                designationFinal = String(row[c]).trim();
                break;
              }
            }
          }
        }

        /* --- 3C) Find attendance rows under this GP block --- */

        const labelToRow = {
          IN1: null,
          OUT1: null,
          IN2: null,
          OUT2: null,
          H_WORK: null,
          OT: null,
          STATUS: null,
        };

        for (let r = gpRow; r <= Math.min(grid.length - 1, gpRow + 15); r++) {
          const label = String(grid[r][0]).trim().toUpperCase();
          if (label === "IN1") labelToRow.IN1 = grid[r];
          else if (label === "OUT1" || label === "Out1".toUpperCase())
            labelToRow.OUT1 = grid[r];
          else if (label === "IN2") labelToRow.IN2 = grid[r];
          else if (label === "OUT2" || label === "Out2".toUpperCase())
            labelToRow.OUT2 = grid[r];
          else if (label === "H WORK" || label === "H Work".toUpperCase())
            labelToRow.H_WORK = grid[r];
          else if (label === "OT") labelToRow.OT = grid[r];
          else if (label === "STATUS") labelToRow.STATUS = grid[r];
        }

        const attendance = {};

        for (const { c, day } of dateCols) {
          // const key = `${day}_10_${year || "2025"}`;
          const key = getDateKey(day, startDate, endDate);

          const getVal = (row) =>
            row && row[c] !== "" && row[c] !== undefined ? row[c] : null;

          attendance[key] = {
            IN_1: getVal(labelToRow.IN1),
            OUT_1: getVal(labelToRow.OUT1),
            IN_2: getVal(labelToRow.IN2),
            OUT_2: getVal(labelToRow.OUT2),
            H_WORK: getVal(labelToRow.H_WORK),
            OT: getVal(labelToRow.OT),
            STATUS: getVal(labelToRow.STATUS),
          };
        }

        const start_date = formattedStartDate;
        const end_date = formattedEndDate;

        /* --- 3D) Final employee object --- */

        employees.push({
          location,
          unit,
          unitName,
          gp_no,
          name,
          start_date,
          end_date,
          present,
          holiday,
          w_off,
          absent,
          leave,
          hour_work,
          ot,
          contractor_name,
          area,
          section,
          sub_section,
          designation: designationFinal,
          attendance,
        });
      }

      console.log("FINAL EMPLOYEES JSON:", employees);
      handleSubmit(employees);
    };

    reader.readAsArrayBuffer(file);
  };

  const handleSubmit = async (payload) => {
    setShowProgress(true);
    setShowError(false);
    setErrorMsg("");

    try {
      const res = await fetch("/api/employee", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) throw new Error(data.error || "Unknown error");
      setShowProgress(false);
    } catch (error) {
      setShowProgress(false);
      setErrorMsg(error.message);
      setShowError(true);
      console.error("Upload failed:", error.message);
    }
  };

  useEffect(() => {
    async function fetchUser() {
      const res = await fetch("/api/auth/me");
      if (res.ok) {
        const data = await res.json();
        setUser(data.user);
      }
    }
    fetchUser();
  }, []);

  return (
    <>
      <div className="h-16 bg-white border-b border-gray-200 shadow-b-xl px-6 flex items-center justify-between fixed top-0 right-0 left-64 z-10">
        <h2 className="text-lg font-semibold">
          Advance Manpower Review And Management Dashboard
        </h2>

        <div className="flex justify-center items-center gap-4">
          <h2>{user !== null ? user.username : "Loading"}</h2>
          {user !== null && user.role !== "admin" ? (
            ""
          ) : (
            <div className="flex items-center ">
              <label className="px-4 py-2 text-sm font-medium bg-rose-600 text-white hover:bg-rose-700 cursor-pointer">
                Upload Excel/CSV
                <input
                  type="file"
                  accept=".xlsx,.xls,.csv"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>
          )}

          <Button onClick={() => router.push("/logout")} variant="destructive">
            Logout
          </Button>
        </div>
      </div>

      {/* ---------- PROGRESS MODAL ---------- */}
      {showProgress && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-999">
          <div className="bg-white p-6 shadow-lg w-80 text-center">
            <h3 className="text-lg font-semibold mb-3">Uploading...</h3>
            <div className="w-full bg-gray-200 rounded-full h-2">
              <div className="bg-rose-700 h-2 w-3/4 rounded-full animate-pulse"></div>
            </div>
            <p className="text-sm text-gray-500 mt-3">Please wait</p>
          </div>
        </div>
      )}
      {/* ---------- ERROR MODAL ---------- */}
      {showError && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-999">
          <div className="bg-white p-6 shadow-lg w-96 text-center">
            <h3 className="text-lg font-semibold text-red-600 mb-2">
              Upload Failed
            </h3>

            <p className="text-sm text-gray-700 mb-4">{errorMsg}</p>

            <Button
              onClick={() => setShowError(false)}
              className="px-4 py-2 bg-red-600 text-white text-sm  hover:bg-red-700 cursor-pointer"
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </>
  );
}
