"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"

import { ProtectedPage } from "../components/ProtectedPage";

export default function Page() {
  const [reports, setReports] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [showCTQModal, setCTQShowModal] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  const [totalPages, setTotalPages] = useState(1);

  const [filterType, setFilterType] = useState("all");

  const [fields, setFields] = useState({
    unit: "",
    totalOperatorsRequired: 0,
    bufferManpowerRequired: 0,
    FTERequired: 0,
    L1Required: 0,
    L2Required: 0,
    L3Required: 0,
    L4Required: 0,
  });

  const [ctqFields, setCTQFields] = useState({
    unit: "",
    totalOperatorsRequired: 0,
    bufferManpowerRequired: 0,
    // L1Required: 0,
    L2Required: 0,
    L3Required: 0,
    L4Required: 0,
    totalCTQStations: 0,
  });

  // --------------------------------------
  // FETCH WITH TRUE BACKEND PAGINATION
  // --------------------------------------
  useEffect(() => {
    fetch(
      `/api/monthly-report/all?page=${currentPage}&limit=${itemsPerPage}&type=${filterType}`
    )
      .then((res) => res.json())
      .then((data) => {
        const monthly = data.reports.map((r) => ({ ...r, type: "monthly" }));
        const ctq = data.ctqReports.map((r) => ({ ...r, type: "ctq" }));

        const combined = [...monthly, ...ctq];

        // Sort by unit → month
        combined.sort((a, b) => {
          const u = a.unit.localeCompare(b.unit);
          if (u !== 0) return u;
          return a.month.localeCompare(b.month);
        });

        setReports(combined);
        setTotalPages(Math.ceil(data.total / itemsPerPage));
      });
  }, [currentPage, filterType]);

  // --------------------------------------
  // MODAL OPEN HANDLERS
  // --------------------------------------
  function openEditModal(report) {
    setSelectedReport(report);

    setFields({
      unit: report.unit,
      totalOperatorsRequired: report.totalOperatorsRequired ?? 0,
      bufferManpowerRequired: report.bufferManpowerRequired ?? 0,
      FTERequired: report.FTERequired ?? 0,
      L1Required: report.L1Required ?? 0,
      L2Required: report.L2Required ?? 0,
      L3Required: report.L3Required ?? 0,
      L4Required: report.L4Required ?? 0,
    });

    setShowModal(true);
  }

  function openCTQEditModal(report) {
    setSelectedReport(report);

    setCTQFields({
      unit: report.unit,
      totalOperatorsRequired: report.totalOperatorsRequired ?? 0,
      bufferManpowerRequired: report.bufferManpowerRequired ?? 0,
      // L1Required: report.L1Required ?? 0,
      L2Required: report.L2Required ?? 0,
      L3Required: report.L3Required ?? 0,
      L4Required: report.L4Required ?? 0,
      totalCTQStations: report.totalCTQStations ?? 0,
    });

    setCTQShowModal(true);
  }

  // --------------------------------------
  // UPDATE MONTHLY REPORT
  // --------------------------------------
  async function handleUpdate() {
    const res = await fetch("/api/monthly-report", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        month: selectedReport.month,
        ...fields,
      }),
    });

    const json = await res.json();
    alert(json.message);

    // Direct update UI
    setReports((prev) =>
      prev.map((r) => (r._id === selectedReport._id ? { ...r, ...fields } : r))
    );

    setShowModal(false);
  }

  // --------------------------------------
  // UPDATE CTQ REPORT
  // --------------------------------------
  async function handleCTQUpdate() {
    const res = await fetch("/api/monthly-report/ctq", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        month: selectedReport.month,
        ...ctqFields,
      }),
    });

    const json = await res.json();
    alert(json.message);

    setReports((prev) =>
      prev.map((r) =>
        r._id === selectedReport._id ? { ...r, ...ctqFields } : r
      )
    );

    setCTQShowModal(false);
  }

  return (
    <>
      <ProtectedPage>
        <div className="">
          {/* FILTER BUTTONS */}
          <div className="mb-4 flex gap-3">
            <Button
              onClick={() => {
                setFilterType("all");
                setCurrentPage(1);
              }}
              className=" bg-gray-700 text-white"
            >
              All
            </Button>

            <Button
              onClick={() => {
                setFilterType("monthly");
                setCurrentPage(1);
              }}
              className=" bg-blue-700 text-white"
            >
              Stations
            </Button>

            <Button
              onClick={() => {
                setFilterType("ctq");
                setCurrentPage(1);
              }}
              className=" bg-green-700 text-white"
            >
              CTQ Stations
            </Button>
          </div>

          <h1 className="text-2xl font-semibold mb-4">Monthly Required</h1>

          {/* TABLE */}
          <Table >
            <TableHeader>
              <TableRow className="bg-gray-100">
                <TableHead className="border p-2">Unit</TableHead>
                <TableHead className="border p-2">Stations</TableHead>
                <TableHead className="border p-2">Month</TableHead>
                <TableHead className="border p-2">Operators Required</TableHead>
                <TableHead className="border p-2">Buffer Needed</TableHead>
                <TableHead className="border p-2">FTE</TableHead>
                <TableHead className="border p-2">L1</TableHead>
                <TableHead className="border p-2">L2</TableHead>
                <TableHead className="border p-2">L3</TableHead>
                <TableHead className="border p-2">L4</TableHead>
                <TableHead className="border p-2">CTQ Count</TableHead>
                <TableHead className="border p-2">Action</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {reports.map((report) => (
                <TableRow
                  key={report._id}
                  className={
                    report.type === "ctq" ? "bg-green-50" : "bg-blue-50"
                  }
                >
                  <TableCell className="border p-2">{report.unit}</TableCell>

                  <TableCell className="border p-2">
                    {report.type === "ctq"
                      ? report.ctqStations || "CTQ Stations"
                      : report.allStations || "All Stations"}
                  </TableCell>

                  <TableCell className="border p-2">{report.month}</TableCell>
                  <TableCell className="border p-2">
                    {report.totalOperatorsRequired ?? 0}
                  </TableCell>
                  <TableCell className="border p-2">
                    {report.bufferManpowerRequired ?? 0}
                  </TableCell>
                  <TableCell className="border p-2">{report.FTERequired ?? 0}</TableCell>
                  <TableCell className="border p-2">{report.L1Required ?? 0}</TableCell>
                  <TableCell className="border p-2">{report.L2Required ?? 0}</TableCell>
                  <TableCell className="border p-2">{report.L3Required ?? 0}</TableCell>
                  <TableCell className="border p-2">{report.L4Required ?? 0}</TableCell>

                  <TableCell className="border p-2">
                    {report.type === "ctq" ? report.totalCTQStations : 0}
                  </TableCell>

                  <TableCell className="border p-2">
                    <Button
                      onClick={() =>
                        report.type === "ctq"
                          ? openCTQEditModal(report)
                          : openEditModal(report)
                      }
                      className="bg-rose-600 text-white px-3 py-1 hover:bg-rose-700 cursor-pointer"
                    >
                      Edit
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          {/* PAGINATION */}
          <div className="flex justify-center gap-3 mt-4">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className={`px-3 py-1 border ${
                currentPage === 1
                  ? "opacity-40"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              Prev
            </button>

            <span className="px-4 py-1 border bg-white">
              Page {currentPage} / {totalPages}
            </span>

            <button
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className={`px-3 py-1 border ${
                currentPage === totalPages
                  ? "opacity-40"
                  : "bg-gray-200 hover:bg-gray-300"
              }`}
            >
              Next
            </button>
          </div>

          {/* ------------------------- */}
          {/* MONTHLY EDIT MODAL */}
          {/* ------------------------- */}
          <Dialog open={showModal} onOpenChange={setShowModal}>
            <DialogContent className="max-w-xl">
              <DialogHeader>
                <DialogTitle>Edit All Stations: {selectedReport?.month}</DialogTitle>
                <DialogDescription>
                  Update all stations manpower fields.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                {Object.keys(fields).map((key) => (
                  <div key={key}>
                    <label className="block font-medium mb-1" hidden={key === "unit"}>{key}</label>
                    <Input
                      type="number"
                      value={fields[key]}
                      onChange={(e) =>
                        setFields({ ...fields, [key]: Number(e.target.value) })
                      }
                      hidden={key === "unit"}
                    />
                  </div>
                ))}
              </div>

              <Button
                onClick={handleUpdate}
                className="w-full bg-rose-600 text-white"
              >
                Update
              </Button>
            </DialogContent>
          </Dialog>

          {/* ------------------------- */}
          {/* CTQ EDIT MODAL */}
          {/* ------------------------- */}
          <Dialog open={showCTQModal} onOpenChange={setCTQShowModal}>
            <DialogContent className="max-w-xl">
              <DialogHeader>
                <DialogTitle>
                  Edit CTQ Stations: {selectedReport?.month}
                </DialogTitle>
                <DialogDescription>
                  Update CTQ-only manpower fields.
                </DialogDescription>
              </DialogHeader>

              <div className="space-y-3 max-h-[60vh] overflow-y-auto pr-2">
                {Object.keys(ctqFields).map((key) => (
                  <div key={key}>
                    <label className="block font-medium mb-1" hidden={key === "unit"}>{key}</label>
                    <Input
                      type="number"
                      value={ctqFields[key]}
                      onChange={(e) =>
                        setCTQFields({
                          ...ctqFields,
                          [key]: Number(e.target.value),
                        })
                      }
                      hidden={key === "unit"}
                    />
                  </div>
                ))}
              </div>

              <Button
                onClick={handleCTQUpdate}
                className="w-full bg-rose-600 text-white"
              >
                Update
              </Button>
            </DialogContent>
          </Dialog>
        </div>
      </ProtectedPage>
    </>
  );
}
