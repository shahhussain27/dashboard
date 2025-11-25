import User from "@/models/User";
import { NextResponse } from "next/server";
import { connectDB } from "@/lib/db";
import jwt from "jsonwebtoken";

export async function POST(req) {
  try {
    await connectDB();

    const token = req.cookies.get("token")?.value;
    const admin = jwt.verify(token, process.env.JWT_SECRET);

    if (admin.role !== "admin")
      return NextResponse.json({ error: "Unauthorized" }, { status: 403 });

    const { username, password, permissions } = await req.json();

    const userExists = await User.findOne({ username });
    if (userExists)
      return NextResponse.json({ error: "User already exists" }, { status: 400 });

    await User.create({
      username,
      password,
      role: "user",
      permissions,
    });

    return NextResponse.json({ success: true });
  } catch (err) {
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
