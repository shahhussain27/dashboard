"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  BarChart,
  Bar,
  AreaChart,
  Area,
  Pie,
  PieChart,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  LabelList,
  Legend,
  CartesianGrid,
  Rectangle,
} from "recharts";
import { Progress } from "@/components/ui/progress";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

import { ProtectedPage } from "../components/ProtectedPage";
import Image from "next/image";
import { Label } from "@/components/ui/label";

export default function DashboardPage() {
  const [dateRange, setDateRange] = useState([null, null]);
  const [value, setValue] = useState("ALL");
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

  const router = useRouter();

  useEffect(() => {
    async function load() {
      setLoading(true);
      setError(null);

      try {
        let url = "/api/employee/all";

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
            (url.includes("?") ? "&" : "?") +
            `unit=${encodeURIComponent(value)}`;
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
    }
    load();
  }, [startDate, endDate, value, level]);

  const COLORS = ["#0088FE", "#00C49F", "#FFBB28", "#FF8042"];
  const LEVEL_COLOR = {
    L1: COLORS[0],
    L2: COLORS[1],
    L3: COLORS[2],
    L4: COLORS[3],
  };

  let buffer = totalOperators - managementRequired?.totalOperatorsRequired;

  const handleMonthChange = (dates) => {
    setDateRange(dates);
  };

  const handleRefresh = () => {
    router.refresh();
  };

  const labelMap = {
    pv: "Operators Required",
    uv: "Operators Available",
  };

  return (
    <>
      <ProtectedPage>
        {!loading && !error && (
          <div className="min-h-screen p-4">
            <div className="mb-2">
              <h2 className="font-semibold">Filters</h2>
              <div className="flex gap-4 max-sm:flex-col">
                {" "}
                <div>
                  <Label className="block mb-2">Select Month</Label>

                  <DatePicker
                    selectsRange={true}
                    showMonthYearPicker={true}
                    startDate={startDate}
                    endDate={endDate}
                    dateFormat="MMMM yyyy"
                    onChange={handleMonthChange}
                    placeholderText="Select Month Range"
                    className="w-60 text-sm p-2 border border-gray-300 rounded-md"
                  />
                </div>
                <div>
                  <Label className="block mb-2">Select Skill Level</Label>

                  <Select
                    value={level === "" ? "ALL" : level}
                    onValueChange={(val) => setLevel(val === "ALL" ? "" : val)}
                  >
                    <SelectTrigger className="w-60">
                      <SelectValue placeholder="Select level" />
                    </SelectTrigger>

                    <SelectContent>
                      <SelectItem value="ALL">All Levels</SelectItem>
                      <SelectItem value="LEVEL-01">Level 1</SelectItem>
                      <SelectItem value="LEVEL-02">Level 2</SelectItem>
                      <SelectItem value="LEVEL-03">Level 3</SelectItem>
                      <SelectItem value="LEVEL-04">Level 4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="block mb-2">Select Unit</Label>

                  <Select
                    // value={value === "" ? "ALL" : value}
                    value={value}
                    // onValueChange={(val) => setValue(val === "ALL" ? "" : val)}
                    onValueChange={(val) => setValue(val)}
                  >
                    <SelectTrigger className="w-60">
                      <SelectValue placeholder="Select Unit" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="ALL">All Units</SelectItem>
                      <SelectItem value="Unit 1">Unit 1</SelectItem>
                      <SelectItem value="Unit 2">Unit 2</SelectItem>
                      <SelectItem value="Unit 3">Unit 3</SelectItem>
                      <SelectItem value="Unit 4">Unit 4</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>
            {/* Top Summary Cards */}
            <div className="grid grid-cols-5 mb-6 gap-4 max-sm:grid-cols-1 max-sm:gap-4">
              {[
                { title: "Total Stations", value: 20 },
                {
                  title: "Total Operators Required",
                  value: managementRequired?.totalOperatorsRequired || 0,
                },
                {
                  title: "Total Operators Available",
                  value: totalOperators || 0,
                },
                {
                  title: "Buffer Manpower Required",
                  value: managementRequired?.bufferManpowerRequired || 0,
                },
                {
                  title: "Buffer Manpower Available",
                  value: buffer <= 0 ? 0 : buffer,
                },
              ].map((card, idx) => (
                <Card key={idx}>
                  <CardHeader>
                    <CardTitle className="text-2xl font-semibold text-gray-800">
                      {card.value || 0}
                    </CardTitle>
                  </CardHeader>

                  <CardContent>
                    <p className="text-xs text-gray-500">{card.title}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Charts + Summary Section */}
            <div className="grid grid-cols-4 gap-4 max-sm:grid-cols-1">
              {/* Graphs */}
              <div className="col-span-3 grid grid-cols-2 gap-4 max-sm:grid-cols-1 overflow-hidden">
                <div className="bg-white rounded-none shadow">
                  <h3 className="text-lg font-bold text-center mb-2 text-gray-600">
                    Manpower Availability Trend
                  </h3>
                  <BarChart
                    style={{
                      width: "100%",
                      maxWidth: "700px",
                      maxHeight: "70vh",
                      aspectRatio: 1.618,
                    }}
                    responsive
                    data={manpowerAvailabilityTrendData}
                    margin={{
                      top: 5,
                      right: 0,
                      left: 0,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis width="auto" />
                    <Tooltip
                      formatter={(value, name) => {
                        const key = name;
                        return [value, labelMap[key]];
                      }}
                    />

                    <Bar
                      dataKey="pv"
                      fill="#82ca9d"
                      activeBar={<Rectangle fill="pink" stroke="blue" />}
                    />
                    <Bar
                      dataKey="uv"
                      fill="#8884d8"
                      activeBar={<Rectangle fill="gold" stroke="purple" />}
                    />
                  </BarChart>
                </div>

                <div className="bg-white rounded-none shadow">
                  <h3 className="text-lg font-bold text-center mb-2 text-gray-600">
                    Attrition Rate Trend
                  </h3>
                  <AreaChart
                    style={{
                      width: "100%",
                      maxWidth: "700px",
                      maxHeight: "70vh",
                      aspectRatio: 1.618,
                    }}
                    responsive
                    data={attritionRateTrendData}
                    margin={{
                      top: 20,
                      right: 0,
                      left: 0,
                      bottom: 0,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis width="auto" />
                    <Tooltip />
                    <Area
                      type="monotone"
                      dataKey="attrition"
                      stroke="#8884d8"
                      fill="#8884d8"
                      dot={{ r: 4 }}
                      activeDot={{ r: 6 }}
                    >
                      {" "}
                      <LabelList
                        dataKey="attrition"
                        position="top"
                        offset={10}
                        style={{ fill: "#000", fontSize: 12, fontWeight: 600 }}
                      />
                    </Area>
                  </AreaChart>
                </div>

                <div className="bg-white rounded-none shadow">
                  <h3 className="text-lg font-bold text-center mb-2 text-gray-600">
                    Buffer Manpower Availability Trend
                  </h3>
                  <BarChart
                    style={{
                      width: "100%",
                      maxWidth: "700px",
                      maxHeight: "70vh",
                      aspectRatio: 1.618,
                    }}
                    responsive
                    data={bufferManpowerAvailabilityData}
                    margin={{
                      top: 5,
                      right: 0,
                      left: 0,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis width="auto" />
                    <Tooltip />
                    <Bar dataKey="buffer" fill="#fca5a5" stroke="#ef4444" />
                  </BarChart>
                </div>

                <div className="bg-white rounded-none shadow">
                  <h3 className="text-lg font-bold text-center mb-2 text-gray-600">
                    Absentism Rate Trend
                  </h3>
                  <BarChart
                    style={{
                      width: "100%",
                      maxWidth: "700px",
                      maxHeight: "70vh",
                      aspectRatio: 1.618,
                    }}
                    responsive
                    data={absentismTrendData}
                    margin={{
                      top: 5,
                      right: 0,
                      left: 0,
                      bottom: 5,
                    }}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis width="auto" />
                    <Tooltip />
                    <Bar dataKey="absentism" fill="#fca5a5" stroke="#ef4444" />
                  </BarChart>
                </div>
              </div>

              {/* Right Summary */}
              <div className="bg-white p-4 rounded-none shadow flex flex-col justify-between">
                <div>
                  <h3 className="text-lg font-semibold mb-4 text-gray-600">
                    Operators Required vs Available
                  </h3>
                  {[
                    {
                      level: "FTE",
                      req: managementRequired?.FTERequired || 0,
                      avail: levels?.FTE || 0,
                    },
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
                    <div
                      key={idx}
                      className="flex justify-between gap-1 py-1 rounded-lg text-sm text-gray-700"
                    >
                      <Card className="flex flex-col justify-center items-center shadow-xl p-6">
                        <p className={`text-xl font-bold `}>{lvl.req}</p>
                        <p>{lvl.level} Required</p>
                      </Card>
                      <Card className="flex flex-col justify-center items-center shadow-xl p-6">
                        <p
                          className="text-xl font-bold"
                          style={{ color: LEVEL_COLOR[lvl.level] || "#999" }}
                        >
                          {lvl.avail}
                        </p>

                        <p>{lvl.level} Available</p>
                      </Card>
                    </div>
                  ))}
                </div>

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
        {/* ---------- LOADING MODAL ---------- */}
        <Dialog open={loading} onOpenChange={setLoading}>
          <DialogContent className="max-w-xl [&>button:last-child]:hidden">
            <DialogHeader className="flex justify-center items-center">
              {/* <Image
                src="/Image/logo.png"
                alt="logo"
                height={100}
                width={100}
              /> */}
              <DialogTitle>Fetching Data...</DialogTitle>
            </DialogHeader>

            <div>
              <Progress value={50} />
              <p className="text-sm text-gray-500">Please wait</p>
            </div>
          </DialogContent>
        </Dialog>

        {/* ---------- ERROR MODAL ---------- */}
        <Dialog open={error} onOpenChange={setError}>
          <DialogContent className="max-w-xl [&>button:last-child]:hidden">
            <DialogHeader className="flex justify-center items-center">
              {/* <Image
                src="/Image/logo.png"
                alt="logo"
                height={100}
                width={100}
              /> */}
              <DialogTitle>Failed to Load Dashboard</DialogTitle>
              <DialogDescription>{error}</DialogDescription>
            </DialogHeader>

            <Button
              onClick={handleRefresh}
              className="px-4 py-2 bg-gray-900 text-white text-sm hover:bg-gray-800 cursor-pointer"
            >
              Retry
            </Button>
          </DialogContent>
        </Dialog>
      </ProtectedPage>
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
