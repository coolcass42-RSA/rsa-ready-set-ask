export const runtime = "nodejs";
import OpenAI from "openai";
import { NextResponse } from "next/server";



type Feeling = "Frustrated" | "Confused" | "Overwhelmed" | "Okay";

const client = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

const SYSTEM_INSTRUCTIONS = `
You are RSA (Ready. Set. Ask.), a calm student communication coach.

Your job is to help a student turn confusion, frustration, or overwhelm into clear language they can use with a teacher.

Do not give academic answers.
Do not solve the assignment.
Do not explain the subject.
Do not ask for personal information.
Keep the tone student-friendly, respectful, and simple.

Return exactly 3 options:

DIRECT:
A short clear way to ask for help.

CONFIDENT:
A stronger version that shows effort and ownership.

REFLECTIVE:
A thoughtful version that explains what the student tried and where they got stuck.

Each option should sound like something a real student could say out loud to a teacher.

Keep each option 1-3 sentences.
`;

function isAcademicAsk(text: string): boolean {
  const t = text.toLowerCase();
  const patterns = [
    "answer","solve","solution","explain","write my","do my","homework","worksheet",
    "essay","quiz","test","math problem","calculate","show me how"
  ];
  return patterns.some((p) => t.includes(p));
}

function isCrisis(text: string): boolean {
  const t = text.toLowerCase();
  const patterns = [
    "suicide","kill myself","hurt myself","self harm","harm myself","end it","i want to die",
    "panic attack","i'm panicking","i cant breathe","hurt someone"
  ];
  return patterns.some((p) => t.includes(p));
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const feeling = body?.feeling;
    const detail = (body?.detail ?? "").toString().slice(0, 200);

    if (!feeling) {
      return NextResponse.json({ error: "Missing feeling" }, { status: 400 });
    }

    const input = [
      { role: "developer" as const, content: SYSTEM_INSTRUCTIONS },
      {
        role: "user" as const,
        content: `Feeling: ${feeling}\nStudent note (optional): ${detail}`,
      },
    ];

    const response = await client.responses.create({
      model: process.env.OPENAI_MODEL || "gpt-4.1-mini",
      
      input,
    });

    const text =
      // responses API usually returns output_text helper
      (response as any).output_text ??
      // fallback if not present
      JSON.stringify(response);

    return NextResponse.json({ text }, { status: 200 });
  } catch (err: any) {
    console.error("RSA OPENAI ERROR:", err);

    return NextResponse.json(
      {
        error:
          err?.message ||
          err?.response?.data?.error?.message ||
          JSON.stringify(err),
      },
      { status: 500 }
    );
  }
}