import { NextResponse } from "next/server";
import bcryptjs from "bcryptjs";
import dbConnect from "../../../../lib/mongoose";
import User from "../../../../models/User";

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const { name, email, password } = body;

    // Simple payload validation
    if (!name || !email || !password) {
      return NextResponse.json(
        { error: "All fields (name, email, password) are required." },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return NextResponse.json(
        { error: "Email address is already in use." },
        { status: 400 }
      );
    }

    // Securely hash the password (salt rounds = 10)
    const hashedPassword = await bcryptjs.hash(password, 10);

    // Create the User record in MongoDB
    const newUser = await User.create({
      name,
      email,
      password: hashedPassword,
      isHost: false
    });

    return NextResponse.json(
      {
        message: "User registered successfully.",
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          avatarUrl: newUser.avatarUrl,
          isHost: newUser.isHost
        }
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Signup API error:", error);
    return NextResponse.json(
      { error: "Internal server error occurred." },
      { status: 500 }
    );
  }
}
