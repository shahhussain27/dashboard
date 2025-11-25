"use client";

import react, { useState, useEffect } from "react";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  AreaChart,
  Area,
  Pie,
  PieChart,
  Cell,
  Legend,
  CartesianGrid,
} from "recharts";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export default function DashboardPage() {
  const [dateRange, setDateRange] = useState([null, null]);
  const [value, setValue] = useState("");
  const [level, setLevel] = useState("");
  const [startDate, endDate] = dateRange;
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentMonth, setCurrentMonth] = useState([]);
  const [totalOperators, setTotalOperators] = useState([]);
  const [levels, setLevels] = useState([]);
  const [managementRequired, setManagementRequired] = useState([]);
  const [manpowerAvailabilityTrendData, setManpowerAvailabilityTrendData] =
    useState([]);
  const [bufferManpowerAvailabilityData, setBufferManpowerAvailabilityData] =
    useState([]);
  const [attritionRateTrendData, setAttritionRateTrendData] = useState([]);
  const [absentismTrendData, setAbsentismTrendData] = useState([]);

  const load = async () => {
    setLoading(true);
    setError(null);

    try {
      let url = "/api/ctq";

      if (startDate && endDate) {
        const s = `${startDate.getFullYear()}-${String(
          startDate.getMonth() + 1
        ).padStart(2, "0")}`;
        const e = `${endDate.getFullYear()}-${String(
          endDate.getMonth() + 1
        ).padStart(2, "0")}`;
        url += `?start=${s}&end=${e}`;
      } else if (startDate && !endDate) {
        const m = `${startDate.getFullYear()}-${String(
          startDate.getMonth() + 1
        ).padStart(2, "0")}`;
        url += `?month=${m}`;
      }

      // UNIT FILTER
      if (value) {
        url +=
          (url.includes("?") ? "&" : "?") + `unit=${encodeURIComponent(value)}`;
      }

      // LEVEL FILTER
      if (level) {
        url +=
          (url.includes("?") ? "&" : "?") +
          `level=${encodeURIComponent(level)}`;
      }

      const res = await fetch(url);
      const json = await res.json();

      setCurrentMonth(json.month);
      setTotalOperators(json.totalOperators);
      setLevels(json.levelCounts);
      setManagementRequired(json.managementRequired);
      setManpowerAvailabilityTrendData(json.manpowerAvailabilityTrendData);
      setBufferManpowerAvailabilityData(json.bufferManpowerAvailability);
      setAttritionRateTrendData(json.attritionRateTrend);
      setAbsentismTrendData(json.absentismTrend);

      setLoading(false);
    } catch (err) {
      setError(err.message);
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [startDate, endDate, value, level]);

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];
  const LEVEL_COLOR = {
    L1: COLORS[0],
    L2: COLORS[1],
    L3: COLORS[2],
    L4: COLORS[3],
  };

  let buffer = totalOperators - managementRequired?.totalOperatorsRequired || 0;

  const handleMonthChange = (dates) => {
    setDateRange(dates);
  };

  const summaryCards = [
    {
      title: "Total CTQ Stations",
      value: managementRequired?.totalCTQStations || 0,
    },
    {
      title: "Total Operators Required",
      value: managementRequired?.totalOperatorsRequired || 0,
    },
    { title: "Total Operators Available", value: totalOperators || 0 },
    {
      title: "Buffer Manpower Required",
      value: managementRequired?.bufferManpowerRequired || 0,
    },
    { title: "Buffer Manpower Available", value: buffer <= 0 ? 0 : buffer },
  ];

  const labelMap = {
    pv: "Operators Required",
    uv: "Operators Available",
  };

  return (
    <>
      {!loading && !error && (
        <div className="min-h-screen bg-gray-100 p-4 md:p-6">
          <div className="mb-2">
            <h2 className="font-semibold">Filters</h2>
            <div className="flex gap-4">
              {" "}
              <div>
                <label className="block mb-2">Select Month</label>

                <DatePicker
                  selectsRange={true}
                  showMonthYearPicker={true}
                  startDate={startDate}
                  endDate={endDate}
                  dateFormat="MMMM yyyy"
                  onChange={handleMonthChange}
                  // isClearable={true}
                  placeholderText="Select Month Range"
                  className="text-sm p-2 border border-gray-300"
                />
              </div>
              <div>
                <label className="block mb-2">Select Skill Level</label>

                <select
                  className="text-sm p-2 border border-gray-300 w-60"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                >
                  <option value="">All Levels</option>
                  <option value="LEVEL-01">Level 1</option>
                  <option value="LEVEL-02">Level 2</option>
                  <option value="LEVEL-03">Level 3</option>
                  <option value="LEVEL-04">Level 4</option>
                </select>
              </div>
              <div>
                <label className="block mb-2">Select Unit</label>

                <select
                  className="text-sm p-2 border border-gray-300 w-60"
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                >
                  <option value="">All Units</option>
                  <option value="Unit 1">Unit 1</option>
                  <option value="Unit 2">Unit 2</option>
                  <option value="Unit 3">Unit 3</option>
                  <option value="Unit 4">Unit 4</option>
                </select>
              </div>
            </div>
          </div>
          {/* SUMMARY CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-6">
            {summaryCards.map((card, idx) => (
              <div
                key={idx}
                className="bg-white p-4 text-center shadow-md rounded-lg border border-gray-100"
              >
                <p className="text-3xl font-bold text-gray-800">{card.value}</p>
                <p className="text-sm text-gray-500">{card.title}</p>
              </div>
            ))}
          </div>

          {/* MAIN GRID */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* LEFT GRAPHS GRID */}
            <div className="lg:col-span-3 grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Manpower Trend */}
              <ChartCard title="Manpower Availability Trend">
                <BarChart
                  width={500}
                  height={300}
                  data={manpowerAvailabilityTrendData}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value, key) => [value, labelMap[key]]} />
                  {/* <Legend formatter={(value) => labelMap[value]} /> */}
                  <Bar dataKey="pv" fill="#82ca9d" />
                  <Bar dataKey="uv" fill="#8884d8" />
                </BarChart>
              </ChartCard>

              {/* Attrition */}
              <ChartCard title="Attrition Rate Trend">
                <AreaChart
                  width={500}
                  height={300}
                  data={attritionRateTrendData}
                >
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="attrition"
                    fill="#fca5a5"
                    stroke="#ef4444"
                  />
                </AreaChart>
              </ChartCard>

              {/* Buffer */}
              <ChartCard title="Buffer Manpower Availability">
                <AreaChart
                  width={500}
                  height={300}
                  data={bufferManpowerAvailabilityData}
                >
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="buffer"
                    fill="#a7f3d0"
                    stroke="#10b981"
                  />
                </AreaChart>
              </ChartCard>

              {/* Absenteeism */}
              <ChartCard title="Absentism Rate Trend">
                <AreaChart width={500} height={300} data={absentismTrendData}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Area
                    type="monotone"
                    dataKey="absentism"
                    fill="#fca5a5"
                    stroke="#ef4444"
                  />
                </AreaChart>
              </ChartCard>
            </div>

            {/* RIGHT SIDE SUMMARY */}
            <div className="bg-white p-4 shadow-md rounded-lg flex flex-col gap-6">
              <h3 className="text-sm text-center font-semibold text-gray-700">
                Operators Required vs Available
              </h3>

              {[
                {
                  level: "L1",
                  req: managementRequired?.L1Required || 0,
                  avail: levels?.["LEVEL-01"] || 0,
                },
                {
                  level: "L2",
                  req: managementRequired?.L2Required || 0,
                  avail: levels?.["LEVEL-02"] || 0,
                },
                {
                  level: "L3",
                  req: managementRequired?.L3Required || 0,
                  avail: levels?.["LEVEL-03"] || 0,
                },
                {
                  level: "L4",
                  req: managementRequired?.L4Required || 0,
                  avail: levels?.["LEVEL-04"] || 0,
                },
              ].map((lvl, idx) => (
                <div key={idx} className="flex items-center justify-between">
                  <div className="bg-gray-50 p-4 rounded-lg shadow-sm text-center flex-1 mx-2">
                    <p className="text-2xl font-bold">{lvl.req}</p>
                    <p className="text-xs">{lvl.level} Required</p>
                  </div>

                  <div className="bg-gray-50 p-4 rounded-lg shadow-sm text-center flex-1 mx-2">
                    <p className="text-2xl font-bold">{lvl.avail}</p>
                    <p className="text-xs">{lvl.level} Available</p>
                  </div>
                </div>
              ))}
              <div className="text-lg py-6">
                <PieChart
                  style={{
                    width: "100%",
                    maxWidth: "500px",
                    maxHeight: "80vh",
                    aspectRatio: 1,
                  }}
                  responsive
                >
                  <Pie
                    data={[
                      { name: "LEVEL-01", value: levels?.["LEVEL-01"] || 0 },
                      { name: "LEVEL-02", value: levels?.["LEVEL-02"] || 0 },
                      { name: "LEVEL-03", value: levels?.["LEVEL-03"] || 0 },
                      { name: "LEVEL-04", value: levels?.["LEVEL-04"] || 0 },
                    ]}
                    innerRadius="80%"
                    outerRadius="100%"
                    cornerRadius="50%"
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {["LEVEL-01", "LEVEL-02", "LEVEL-03", "LEVEL-04"].map(
                      (_, index) => (
                        <Cell
                          key={index}
                          fill={COLORS[index % COLORS.length]}
                        />
                      )
                    )}{" "}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </div>
            </div>
          </div>
        </div>
      )}
      {loading && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-9999">
          <div className="bg-white p-6 shadow-lg w-80 text-center">
            <h3 className="text-lg font-semibold mb-3">Fetching Data...</h3>
            <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
              <div className="bg-rose-700 h-2 w-3/4 rounded-full animate-pulse"></div>
            </div>
            <p className="text-sm text-gray-500">Please wait</p>
          </div>
        </div>
      )}

      {/* ---------- ERROR MODAL ---------- */}
      {error && (
        <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-9999">
          <div className="bg-white p-6 shadow-lg w-96 text-center">
            <h3 className="text-lg font-semibold text-red-600 mb-2">
              Failed to Load Dashboard
            </h3>
            <p className="text-sm text-gray-700 mb-4">{error}</p>

            <button
              onClick={() => load()}
              className="px-4 py-2 bg-gray-900 text-white text-sm hover:bg-gray-800 cursor-pointer"
            >
              Retry
            </button>
          </div>
        </div>
      )}
    </>
  );
}

/* REUSABLE CHART WRAPPER */
function ChartCard({ title, children }) {
  return (
    <div className="bg-white p-5 shadow-md rounded-lg border border-gray-100 flex flex-col items-center">
      <h3 className="text-base font-semibold text-gray-700 mb-4">{title}</h3>
      <div className="w-full flex justify-center">{children}</div>
    </div>
  );
}
