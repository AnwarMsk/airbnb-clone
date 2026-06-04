import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "../../auth/[...nextauth]/route";
import dbConnect from "../../../../lib/mongoose";
import User from "../../../../models/User";

export async function POST() {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    await dbConnect();
    const userId = (session.user as any).id;

    const user = await User.findById(userId);
    if (!user) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    user.isHost = true;
    if (!user.hostProfile) {
      user.hostProfile = {
        superhost: false,
        responseRate: 100,
        bio: `Hi, I'm ${user.name}! I look forward to hosting you.`
      };
    }

    await user.save();

    return NextResponse.json({ 
      success: true, 
      message: "Successfully onboarded as a host.",
      user: {
        id: user._id.toString(),
        name: user.name,
        email: user.email,
        isHost: user.isHost
      }
    });
  } catch (error: any) {
    console.error("Host setup error:", error);
    return NextResponse.json({ error: "Server error", details: error.message }, { status: 500 });
  }
}
