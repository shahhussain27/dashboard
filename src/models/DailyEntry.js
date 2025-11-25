import mongoose from "mongoose";

const DailyEntrySchema = new mongoose.Schema(
  {
    date: { type: String, required: true },
    empId: { type: String, required: true },
    skillLevel: { type: String, required: true },
    unit: { type: String, required: true },
    source: { type: String, required: true },
    type: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.models.DailyEntry ||
  mongoose.model("DailyEntry", DailyEntrySchema);
