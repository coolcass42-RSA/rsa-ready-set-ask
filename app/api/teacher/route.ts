import OpenAI from "openai";
import { NextResponse } from "next/server";

const client = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export async function POST(req: Request) {
  try {
    const { feeling, voice } = await req.json();

    const prompt = `
You are helping a middle or high school student prepare to ask their teacher for help.

Feeling: ${feeling}
Voice: ${voice}

Write ONE natural question the student could say.

Rules:
- Maximum 45 words.
- Sound like a real student.
- Do not sound like AI.
- Be respectful.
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