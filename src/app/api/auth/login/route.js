import { NextResponse } from "next/server";
import User from "@/models/User";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { connectDB } from "@/lib/db";

export async function POST(req) {
  try {
    await connectDB();

    const { username, password } = await req.json();
    const user = await User.findOne({ username });

    if (!user)
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );

    const match = await bcrypt.compare(password, user.password);
    if (!match)
      return NextResponse.json(
        { error: "Invalid username or password" },
        { status: 401 }
      );

    const token = jwt.sign(
      {
        id: user._id,
        username: user.username, 
        role: user.role,
        permissions: user.permissions,
      },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    const res = NextResponse.json({
      success: true,
      user: {
        username: user.username,
        role: user.role,
        permissions: user.permissions,
      },
    });

    // Set cookie (httpOnly)
    res.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7, // 7 days
    });

    return res;
  } catch (err) {
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
