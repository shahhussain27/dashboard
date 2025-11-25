"use client";

import { useState, useEffect } from "react";
import { ProtectedPage } from "../components/ProtectedPage";

export default function Page() {
  const [entries, setEntries] = useState([]);
  const [date, setDate] = useState("");
  const [skillLevel, setSkillLevel] = useState("");
  const [source, setSource] = useState("");
  const [type, setType] = useState("");
  const [unit, setUnit] = useState("");
  const [empId, setEmpId] = useState("");
  const [exportStart, setExportStart] = useState("");
  const [exportEnd, setExportEnd] = useState("");

  const handleSubmit = async () => {
    if (!date || !skillLevel || !source || !type || !unit || !empId) {
      alert("Fill all fields");
      return;
    }

    const res = await fetch("/api/daily-entry/create", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        date,
        empId,
        skillLevel,
        unit,
        source,
        type,
      }),
    });

    const data = await res.json();
    if (data.success) {
      alert("Entry Created!");
      fetchEntries();
    } else {
      alert(data.error);
    }
  };

  const exportData = async () => {
    try {
      const query = new URLSearchParams();
      if (exportStart) query.append("start", exportStart);
      if (exportEnd) query.append("end", exportEnd);

      const res = await fetch(`/api/daily-entry/export?${query.toString()}`);

      if (!res.ok) {
        alert("Export failed");
        return;
      }

      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);

      const a = document.createElement("a");
      a.href = url;
      a.download = `daily-entry-${Date.now()}.xlsx`;
      a.click();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("Something went wrong");
    }
  };

  const fetchEntries = async () => {
    const res = await fetch("/api/daily-entry/list");
    const data = await res.json();
    setEntries(data);
  };

  useEffect(() => {
    fetchEntries();
  }, []);

  return (
    <>
      <ProtectedPage>
        <>
          <h1 className="text-2xl font-semibold mb-4">Daily Entry</h1>
          <div className="p-6 bg-white shadow-md mb-8">
            <h2 className="text-xl font-semibold mb-6 text-gray-800">
              Defect Reporting
            </h2>
            {/* The grid now uses 'lg:grid-cols-3' for desktop/large screens, but defaults to 'grid-cols-1' or 'grid-cols-2' for better mobile responsiveness. */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
              {/* Select Date */}
              <div className="flex flex-col">
                <label
                  htmlFor="date-input"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Select Date
                </label>
                <input
                  id="date-input"
                  type="date"
                  className="block w-full px-3 py-2 border border-gray-300 shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              {/* Select Types of defects */}
              <div className="flex flex-col">
                <label
                  htmlFor="defect-type-select"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Select Type of Defect
                </label>
                <select
                  id="defect-type-select"
                  className="block w-full px-3 py-2 border border-gray-300 shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                >
                  <option value="">-- Select --</option>
                  <option value="Fitment / Functional Defect">
                    Fitment / Functional Defect
                  </option>
                  <option value="Handling Defect">Handling Defect</option>
                  <option value="Aesthetic Defect">Aesthetic Defect</option>
                </select>
              </div>

              {/* Select Source of defects */}
              <div className="flex flex-col">
                <label
                  htmlFor="defect-source-select"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Select Source of Defect
                </label>
                <select
                  id="defect-source-select"
                  className="block w-full px-3 py-2 border border-gray-300 shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                  value={source}
                  onChange={(e) => setSource(e.target.value)}
                >
                  <option value="">-- Select --</option>
                  <option value="Internal Defects">Internal Defects</option>
                  <option value="Customer Complaints">
                    Customer Complaints
                  </option>
                  <option value="Firewall Defects">Firewall Defects</option>
                </select>
              </div>

              {/* Select Skill Level */}
              <div className="flex flex-col">
                <label
                  htmlFor="skill-level-select"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Select Skill Level
                </label>
                <select
                  id="skill-level-select"
                  className="block w-full px-3 py-2 border border-gray-300 shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                  value={skillLevel}
                  onChange={(e) => setSkillLevel(e.target.value)}
                >
                  <option value="">-- Select --</option>
                  <option value="LEVEL-01">Level 1</option>
                  <option value="LEVEL-02">Level 2</option>
                  <option value="LEVEL-03">Level 3</option>
                  <option value="LEVEL-04">Level 4</option>
                </select>
              </div>

              {/* Select Unit */}
              <div className="flex flex-col">
                <label
                  htmlFor="unit-select"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Select Unit
                </label>
                <select
                  id="unit-select"
                  className="block w-full px-3 py-2 border border-gray-300 shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                >
                  <option value="">-- Select --</option>
                  <option value="Unit 1">Unit 1</option>
                  <option value="Unit 2">Unit 2</option>
                  <option value="Unit 3">Unit 3</option>
                  <option value="Unit 4">Unit 4</option>
                </select>
              </div>

              {/* Enter Employee ID */}
              <div className="flex flex-col">
                <label
                  htmlFor="emp-id-input"
                  className="block text-sm font-medium text-gray-700 mb-1"
                >
                  Enter Employee ID
                </label>
                <input
                  id="emp-id-input"
                  type="text" // Assuming employee ID is typically a text/number input
                  className="block w-full px-3 py-2 border border-gray-300 shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 text-sm"
                  value={empId}
                  onChange={(e) => setEmpId(e.target.value)}
                  placeholder="e.g., 12345"
                />
              </div>
            </div>

            {/* Submit Button - Positioned below the main grid and spans all columns for better prominence */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-3 pt-4 flex justify-end">
                <button
                  onClick={handleSubmit}
                  className="w-full lg:w-auto flex justify-center items-center py-2 px-6 border border-transparent shadow-sm text-base font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition duration-150 ease-in-out cursor-pointer"
                >
                  Submit Report
                </button>
              </div>
            </div>
          </div>

          {/* EXPORT SECTION */}
          <div className="p-4 bg-white shadow-md my-6">
            <h2 className="text-lg font-semibold mb-3">Export Reports</h2>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium">Start Date</label>
                <input
                  type="date"
                  className="w-full border p-2"
                  onChange={(e) => setExportStart(e.target.value)}
                />
              </div>

              <div>
                <label className="text-sm font-medium">End Date</label>
                <input
                  type="date"
                  className="w-full border p-2"
                  onChange={(e) => setExportEnd(e.target.value)}
                />
              </div>

              <div className="flex items-end">
                <button
                  onClick={exportData}
                  className="w-full bg-green-600 text-white py-2 px-4 rounded hover:bg-green-700"
                >
                  Export Excel
                </button>
              </div>
            </div>
          </div>

          {/* TABLE */}
          <table className="w-full border-collapse border border-gray-400">
            <thead>
              <tr className="bg-gray-100">
                <th className="border p-2">Date</th>
                <th className="border p-2">Employee ID</th>
                <th className="border p-2">Skill Level</th>
                <th className="border p-2">Unit</th>
                <th className="border p-2">Source</th>
                <th className="border p-2">Type</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr key={e._id}>
                  <td className="border p-2">{e.date}</td>
                  <td className="border p-2">{e.empId}</td>
                  <td className="border p-2">{e.skillLevel}</td>
                  <td className="border p-2">{e.unit}</td>
                  <td className="border p-2">{e.source}</td>
                  <td className="border p-2">{e.type}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      </ProtectedPage>
    </>
  );
}
