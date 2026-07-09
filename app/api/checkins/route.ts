import { NextResponse } from "next/server";

let checkins = [
  {
    id: "1",
    studentName: "Jordan M.",
    lastCheckIn: "Confused about solving systems of equations",
    mood: "Frustrated",
    status: "Working",
    trend: "Improving",
    updatedAt: Date.now(),
  },
  {
    id: "2",
    studentName: "Aaliyah R.",
    lastCheckIn: "Unsure how to start essay introduction",
    mood: "Stuck",
    status: "Requested Help",
    trend: "Needs Follow-Up",
    updatedAt: Date.now(),
  },
  {
    id: "3",
    studentName: "Diego L.",
    lastCheckIn: "Reviewed notes but still confused about variables",
    mood: "Unsure",
    status: "Working",
    trend: "Stable",
    updatedAt: Date.now(),
  },
];

export async function GET() {
  return NextResponse.json(checkins);
}

export async function POST(req: Request) {
  const body = await req.json();
const { id, patch, studentName, lastCheckIn, mood, status, trend } = body;
  const idx = checkins.findIndex((c) => c.id === id);

if (idx === -1) {
  const newCheckin = {
    id,
    studentName,
    lastCheckIn,
    mood,
    status,
    trend,
    updatedAt: Date.now(),
  };

  checkins.unshift(newCheckin);

  return NextResponse.json({ ok: true, added: newCheckin });
}
  if (idx === -1) {
    const newCheckin = {
      id,
      studentName,
      lastCheckIn,
      mood,
      status,
      trend,
      updatedAt: Date.now(),
    };

    checkins.unshift(newCheckin);

    return NextResponse.json({ ok: true, added: newCheckin });
  }

  checkins[idx] = {
    ...checkins[idx],
    ...patch,
    updatedAt: Date.now(),
  };

  return NextResponse.json({
    ok: true,
    updated: checkins[idx],
  });
}