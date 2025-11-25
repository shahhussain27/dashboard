import mongoose from "mongoose";
import bcrypt from "bcrypt";

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    
    role: {
      type: String,
      enum: ["admin", "user"],
      default: "user",
    },

    permissions: {
      type: [String], // list of allowed pages
      default: [],
    }
  },
  { timestamps: true }
);

// Hash password BEFORE saving
UserSchema.pre("save", async function (next) {
  if (!this.isModified("password")) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

export default mongoose.models.User || mongoose.model("User", UserSchema);
