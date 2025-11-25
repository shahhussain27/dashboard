import mongoose from "mongoose";

const ctqReportSchema = new mongoose.Schema(
  {
    month: { type: String, required: true },
    unit: { type: String, required: true },
    start_date: { type: String, required: true },
    end_date: { type: String, required: true },
    totalOperatorsRequired: { type: Number, default: 0 },
    bufferManpowerRequired: { type: Number, default: 0 },

    L1Required: { type: Number, default: 0 },
    L2Required: { type: Number, default: 0 },
    L3Required: { type: Number, default: 0 },
    L4Required: { type: Number, default: 0 },
    totalCTQStations: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.models.CTQReport ||
  mongoose.model("CTQReport", ctqReportSchema);
