import { NextResponse } from "next/server";

export async function POST(request) {
  try {
    const body = await request.json();
    const { streak, logs } = body;

    let suggestion = "Take a moment to stretch and hydrate today.";

    // Basic adaptive logic
    if (streak > 3) {
      suggestion = "You are on a roll! Keep up the momentum with a light 15-minute mobility routine so you don't burn out.";
    } else if (logs && logs.length > 0) {
      const lastActivity = logs[0];
      if (lastActivity.type === "Strength Training") {
        suggestion = "Great job on the strength training. Consider doing some Yoga or light Cardiovascular work today for active recovery.";
      } else if (lastActivity.type === "Running") {
        suggestion = "Since you ran recently, try focusing on core strength or an upper body routine today.";
      } else {
        suggestion = "A brisk 20-minute walk can do wonders for your daily consistency metric today.";
      }
    } else {
      suggestion = "Start small today! Just 10 minutes of walking is enough to start your journey.";
    }

    // Delay to feel like complex AI processing 
    await new Promise(resolve => setTimeout(resolve, 800));

    return NextResponse.json({ suggestion });
  } catch (error) {
    return NextResponse.json({ suggestion: "Keep going, you've got this!" }, { status: 500 });
  }
}
