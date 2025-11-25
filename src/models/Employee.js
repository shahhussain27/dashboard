import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema({}, { strict: false });

const employeeSchema = new mongoose.Schema(
  {
    location: String,
    unit: String,
    unitName: String,
    gp_no: String,
    name: String,
    present: Number,
    holiday: Number,
    w_off: Number,
    absent: Number,
    leave: Number,
    hour_work: Number,
    ot: Number,
    contractor_name: String,
    area: String,
    section: String,
    sub_section: String,
    designation: String,
    start_date: String,
    end_date: String,

    attendance: {
      type: attendanceSchema,
      default: {},
    },
  },
  { timestamps: true }
);

export default mongoose.models.Employee ||
  mongoose.model("Employee", employeeSchema);
