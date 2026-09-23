import { NextResponse } from 'next/server';

export async function POST(req: Request) {
  try {
    const { reflection, quote } = await req.json();

    // A simple mock for AI based response
    let prompt = "What detail in this thought deserves one more minute?";
    if (reflection.toLowerCase().includes("slow")) {
      prompt = "What would protecting that quieter moment look like today?";
    } else if (reflection.length > 50) {
      prompt = "You seem to have a lot on your mind. How can you carry this thought with you?";
    } else {
      prompt = "What would protecting that quieter moment look like today?";
    }

    return NextResponse.json({ prompt });
  } catch (e) {
    return NextResponse.json({ prompt: "What detail in this thought deserves one more minute?" }, { status: 400 });
  }
}
