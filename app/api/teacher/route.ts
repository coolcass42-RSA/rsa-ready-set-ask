import OpenAI from "openai";
import { NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const voice = String(body?.voice ?? "").slice(0, 30);
    const detail = String(body?.detail ?? "").slice(0, 400);
    const coach = body?.coach;

    if (!voice || !detail || !coach?.name || !coach?.destination) {
      return NextResponse.json(
        { error: "Missing question-building context." },
        { status: 400 }
      );
    }

    const coachName = String(coach.name).slice(0, 60);
    const coachTitle = String(coach.title ?? "").slice(0, 80);
    const supportType = String(coach.supportType ?? "").slice(0, 100);
    const firstPrompt = String(coach.firstPrompt ?? "").slice(0, 180);
    const tone = String(coach.tone ?? "calm").slice(0, 40);
    const destination = String(coach.destination).slice(0, 100);

    const prompt = `
You are helping a middle or high school student prepare to speak with ${destination}.

Coach: ${coachName}
Coach role: ${coachTitle}
Support context: ${supportType}
Coach tone: ${tone}
Prompt the student answered: ${firstPrompt}
Student's own words: ${detail}
Voice: ${voice}

Write ONE natural question or conversation opener the student could say to ${destination}.

Rules:
- Maximum 45 words.
- Sound like a real student.
- Do not sound like AI.
- Be respectful.
- Preserve the student's meaning without inventing facts.
- Match the coach's tone without naming the coach.
- Do not explain anything.
- Return ONLY the question.
`;

    const response = await client.responses.create({
      model: "gpt-5.5",
      input: prompt,
    });

    return NextResponse.json({
      question: response.output_text,
    });

  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Unable to generate question." },
      { status: 500 }
    );
  }
}
