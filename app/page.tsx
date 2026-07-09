"use client";

import { useMemo, useState } from "react";

type Feeling = "Frustrated" | "Confused" | "Overwhelmed" | "Okay" | "Accomplished";
type NextStep =
  | "TryAgain"
  | "AskTeacher"
  | "Reset"
  | "ReadBook"
  | "ExtraCredit"
  | "Reflect";
type Step = 1 | 2 | 3 | 4 | 5;
type VoiceChoice = "Direct" | "Confident" | "Reflective";
const NEXT_STEP_LABEL: Record<NextStep, string> = {
  TryAgain: "I want to try again from the start.",
  AskTeacher: "I want to ask my teacher for help.",
  Reset: "I need a short reset before continuing.",

  ReadBook: "I want to read a book.",
  ExtraCredit: "Ask teacher for extra credit.",
  Reflect: "Reflection on my work.",
};

export default function HomePage() {
  const [aiTeacherQuestion, setAiTeacherQuestion] = useState("");
const [aiTeacherLoading, setAiTeacherLoading] = useState(false);
  const [step, setStep] = useState<Step>(1);
  const [voiceChoice, setVoiceChoice] = useState<VoiceChoice | null>(null);
  const [finalQuestion, setFinalQuestion] = useState("");
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const [detail, setDetail] = useState("");
  const [aiText, setAiText] = useState("");
  const [choice, setChoice] = useState<NextStep | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [topic, setTopic] = useState("");
 async function playVoice(text: string) {
  
  if (!text.trim()) return;

  try {
    const response = await fetch("/api/voice", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ text }),
    });

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);

    const audio = new Audio(url);
    audio.play();
  } catch (err) {
    console.error(err);
  }
}
  const [whatITried, setWhatITried] = useState("");
  const [whereImStuck, setWhereImStuck] = useState("");
  const [generatedQuestion, setGeneratedQuestion] = useState("");
  const [whatWentWell, setWhatWentWell] = useState("");
const [nextTime, setNextTime] = useState("");
  const nextStepOptions = useMemo(() => {
  if (feeling === "Accomplished") {
    return ["ReadBook", "ExtraCredit", "Reflect"] as NextStep[];
  }
  return ["TryAgain", "AskTeacher", "Reset"] as NextStep[];
}, [feeling]);
  feeling === "Accomplished"
    ? ["ReadBook", "ExtraCredit", "Reflect"]
    : ["TryAgain", "AskTeacher", "Reset"];
  const title = useMemo(() => {
    if (step === 1) return "Ready.";
    if (step === 2) return "Set.";
    if (step === 3) return "Ask.";
    return "Done.";
  }, [step]);
const teacherQuestion = useMemo(() => {
  const parts: string[] = [];

  if (topic.trim()) {
    parts.push(`Hi, I need help with: ${topic.trim()}.`);
  }

  if (whatITried.trim()) {
    parts.push(`What I tried: ${whatITried.trim()}.`);
  }

  if (whereImStuck.trim()) {
    parts.push(`Where I'm stuck: ${whereImStuck.trim()}.`);
    
  }

  parts.push(
    "Can you show me the next step (and why), then let me try one on my own?"
  );

  return parts.join("\n");
}, [topic, whatITried, whereImStuck]);
 async function getAIReflection(f: Feeling, d: string) {
  

  setLoading(true);
  setError(null);

  try {
    const res = await fetch("/api/rsa", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ feeling: f, detail: d }),
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data?.error || "Request failed");

    setAiText(data?.text || "");
await fetch("/api/checkins", {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({
    id: String(Date.now()),
    studentName: "Student Reflection",
    lastCheckIn: d || `${f} check-in`,
    mood: f,
    status: "Requested Help",
    trend: "Needs Follow-Up",
  }),
});

setStep(2);
    setStep(2);
  } catch (e: any) {
    setError(e?.message || "Something went wrong");
  } finally {
    setLoading(false);
  }
}
function restart() {
  setStep(1);
  setFeeling(null);
  setDetail("");
  setAiText("");
  setChoice(null);
  setError(null);
  setLoading(false);
  setTopic("");
  setWhatITried("");
  setWhereImStuck("");
}
function generateTeacherQuestion() {
  setGeneratedQuestion(teacherQuestion);
}
async function getTeacherQuestion(v: VoiceChoice) {
  setAiTeacherLoading(true);
  setAiTeacherQuestion("");

  const res = await fetch("/api/teacher", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      feeling,
      voice: v,
    }),
  });

  const data = await res.json();
  setAiTeacherQuestion(data.question || teacherQuestion);
  setAiTeacherLoading(false);
}
  return (
  
    <main className="card">
      <div className="pill">RSA – Ready. Set. Ask.</div>
      <h1 className="h1" style={{ marginTop: 10 }}>
        {title}
      </h1>
      <p className="sub">A calm check-in to help you slow down and choose your next step.</p>

      {step === 1 && (
        <>
          <h2 style={{ fontSize: 16, margin: "0 0 8px" }}>How are you feeling right now?</h2>

          <div className="row" style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}>
            {(["Frustrated", "Confused", "Overwhelmed", "Okay", "Accomplished"] as Feeling[]).map(
              (f) => (
                <button
                  key={f}
                  className={`btn ${feeling === f ? "btnSelected" : ""}`}
                  onClick={() => setFeeling(f)}
                  type="button"
                >
                  {f}
                </button>
              )
            )}
          </div>

          <div className="hr" />

          <p className="small" style={{ margin: "0 0 8px" }}>
            Optional (max 200 characters): What’s going on?
          </p>

          <textarea
            value={detail}
            onChange={(e) => {
              const v = e.target.value;
              setDetail(v.length > 200 ? v.slice(0, 200) : v);
            }}
            rows={3}
            placeholder="Example: I don’t get what the directions are asking…"
          />

          <div style={{ display: "flex", justifyContent: "space-between", marginTop: 10 }}>
            <span className="small">{detail.length}/200</span>
            <button
              className="btn btnPrimary"
              onClick={() => feeling && getAIReflection(feeling, detail)}
              disabled={!feeling || loading}
              style={{ width: 220 }}
              type="button"
            >
              {loading ? "…" : "Continue"}
            </button>
          </div>

          {error && <p style={{ color: "crimson", marginTop: 10 }}>{error}</p>}
        </>
      )}

      {step === 2 && (
        <>
          <div className="pill">
            Feeling: <b>{feeling}</b>
          </div>

          <div className="hr" />


          <div className="hr" />
          <p style={{ marginTop: 0, lineHeight: 1.5, fontWeight: 700 }}>
  You’ve got this.
</p>

<p style={{ marginTop: 10, lineHeight: 1.5 }}>
  What do you need next?
</p>

          <h2 style={{ fontSize: 16, margin: "0 0 8px" }}>What do you want to do next?</h2>
          <div className="row">
            {nextStepOptions.map((k) => (
              <button
                key={k}
                className="btn"
                onClick={() => {
  if (k === "TryAgain") {
    restart();
    return;
  }

  setChoice(k);

  if (k === "Reset") {
    setStep(3); // go to the Step 3 screen
    return;
  }
if (k === "AskTeacher") {
  setStep(3);
  return;
}
  setStep(3); // AskTeacher also goes to step 3
}}
                type="button"
              >
                {NEXT_STEP_LABEL[k]}
              </button>
            ))}
          </div>

          <div className="hr" />
          <button className="btn" onClick={restart} type="button">
            Start over
          </button>
        </>
      )}

  {/* STEP 3: Ask Teacher */}
  {step === 3 && choice === "AskTeacher" && (
  <main className="card">
    <h2>Ask.</h2>

    <p className="sub">
      Choose the style that feels most like you.
    </p>

    <button
      className="btn"
      onClick={() => {
       setVoiceChoice("Direct");
getTeacherQuestion("Direct");
setStep(4);
      }}
    >
      Direct
    </button>

    <button
      className="btn"
      onClick={() => {
        setVoiceChoice("Confident");
getTeacherQuestion("Confident");
setStep(4);     
 }}
    >
      Confident
    </button>

    <button
      className="btn"
      onClick={() => {
        setVoiceChoice("Reflective");
getTeacherQuestion("Reflective");
setStep(4);
      }}
    >
      Reflective
    </button>
  </main>
)}
{step === 4 && choice === "AskTeacher" && voiceChoice && (  <main className="card">
    <h2>Ask.</h2>

    <p className="sub">
      Here’s a {voiceChoice.toLowerCase()} way to ask your teacher.
    </p>

    <div className="pill">
      Voice: <b>{voiceChoice}</b>
    </div>

    <div className="hr" />

    <p style={{ fontSize: 18, lineHeight: 1.5 }}>
  {aiTeacherLoading ? "Writing your question..." : aiTeacherQuestion || teacherQuestion}
</p>

<div className="hr" />

<h2>🎤 RSA Coach</h2>

<p className="sub">
Hi! I'm RSA Coach.
</p>

<p style={{ lineHeight: 1.7 }}>
Before you ask your teacher, let's practice together.

<br /><br />

Choose the practice style that feels most comfortable.

</p>

<div className="hr" />

<button
  className="btn"
  style={{ marginTop: 14 }}
  onClick={() => {}}
>
🔇 Use Quiet Practice
</button>

<p className="sub">
Read your question silently or whisper it to yourself.
Perfect if you're sitting in class.
</p>

<button
  className="btn"
  style={{ marginTop: 14 }}
  onClick={() => playVoice(aiTeacherQuestion || teacherQuestion)}
>
🎧 Listen to Coach
</button>

<p className="sub">
I'll read your question first while you follow along.
Great with headphones.
</p>

<button
  className="btn"
  style={{ marginTop: 14 }}
  onClick={() => playVoice(aiTeacherQuestion || teacherQuestion)}
>
🎤 Practice Out Loud
</button>

<p className="sub">
Practice saying your question before talking to your teacher.
</p>  

    <button
      className="btn btnPrimary"
      type="button"
onClick={() => setStep(5)}    >
      I’m ready to ask
    </button>

    <button
      className="btn"
      style={{ marginTop: 12 }}
      onClick={() => setStep(3)}
      type="button"
    >
      Try another voice
    </button>

    <button
      className="btn"
      style={{ marginTop: 12 }}
      onClick={restart}
      type="button"
    >
      Start over
    </button>
  </main>
)}
  {/* STEP 3: Reset */}
{step === 3 && choice === "Reset" && (
  <main className="card">
    <h2>Reset.</h2>

    <p className="sub">
      Take 30 seconds. You don’t need to fix everything right now.
    </p>

    <ol>
      <li>Breathe in for 4</li>
      <li>Hold for 2</li>
      <li>Breathe out for 6</li>
      <li>Repeat 3 times</li>
    </ol>

    <button className="btn" onClick={() => setStep(2)}>
      Back to options
    </button>

    <button className="btn" onClick={restart}>
      Start over
    </button>
  </main>
)}
{false && step === 3 && choice === "AskTeacher" && (  <>
    <h2 style={{ marginTop: 8 }}>Let’s write a clear question for your teacher</h2>
    <p className="sub">Fill in what you can. You don’t need perfect words.</p>

    <label className="small">What is the topic or assignment?</label>
    <input
      type="text"
      value={topic}
      onChange={(e) => setTopic(e.target.value)}
      placeholder="Example: fractions homework, essay intro, math test review"
    />

    <label className="small" style={{ marginTop: 8 }}>
      What have you already tried?
    </label>
    <textarea
      value={whatITried}
      onChange={(e) => setWhatITried(e.target.value)}
      placeholder="Example: re-read notes, watched the example video"
    />

    <label className="small" style={{ marginTop: 8 }}>
      Where are you stuck?
    </label>
    <textarea
      value={whereImStuck}
      onChange={(e) => setWhereImStuck(e.target.value)}
      placeholder="Example: I don’t understand step 3"
    />

    <button
      className="btn btnPrimary"
      style={{ marginTop: 12 }}
      onClick={generateTeacherQuestion}
      type="button"
    >
      Generate question
    </button>

    {generatedQuestion && (
      <div style={{ marginTop: 12 }}>
        <p className="small">You can say or copy this:</p>
        <textarea readOnly value={generatedQuestion} />
      </div>
    )}

    <button className="btn" style={{ marginTop: 12 }} onClick={restart} type="button">
      Start over
    </button>
  </>
)}

{/* STEP 3: Reflect */}
{step === 3 && choice === "Reflect" && (
  <>
    <h2 style={{ marginTop: 8 }}>Reflect.</h2>
    <p style={{ lineHeight: 1.5 }}>
      Take 30 seconds. What went well, and what do you want to improve next time?
    </p>

    <label className="small">What went well?</label>
    <textarea
      value={whatWentWell}
      onChange={(e) => setWhatWentWell(e.target.value)}
      placeholder="Example: I stayed focused and finished strong"
    />

    <label className="small" style={{ marginTop: 8 }}>
      What will you do differently next time?
    </label>
    <textarea
      value={nextTime}
      onChange={(e) => setNextTime(e.target.value)}
      placeholder="Example: I’ll double-check my answers before turning it in"
    />

    <button className="btn btnPrimary" style={{ marginTop: 12 }} onClick={() => setStep(4)} type="button">
      Finish
    </button>

    <button className="btn" style={{ marginTop: 12 }} onClick={restart} type="button">
      Start over
    </button>
  </>
)}

{/* STEP 3: ReadBook */}
{step === 3 && choice === "ReadBook" && (
  <>
    <h2 style={{ marginTop: 8 }}>Read.</h2>
    <p style={{ lineHeight: 1.5 }}>
      Nice choice. Pick a book and read for 10 minutes. When you’re done, you can come back and reflect.
    </p>

    <button className="btn btnPrimary" style={{ marginTop: 12 }} onClick={() => setStep(4)} type="button">
      Finish
    </button>

    <button className="btn" style={{ marginTop: 12 }} onClick={restart} type="button">
      Start over
    </button>
  </>
)}

{/* STEP 3: ExtraCredit */}
{step === 3 && choice === "ExtraCredit" && (
  <>
    <h2 style={{ marginTop: 8 }}>Extra Credit.</h2>
    <p style={{ lineHeight: 1.5 }}>
      Ask your teacher what extra credit is available and what the best next step would be.
    </p>

    <button className="btn btnPrimary" style={{ marginTop: 12 }} onClick={() => setStep(4)} type="button">
      Finish
    </button>

    <button className="btn" style={{ marginTop: 12 }} onClick={restart} type="button">
      Start over
    </button>
  </>
)}

{step === 5 && choice === "AskTeacher" && voiceChoice && ( 
    <main className="card">
    <h1 className="h1">🎉 Great Job!</h1>

    <h2>You did something brave today.</h2>

    <p className="sub">
      You asked for help. You showed courage. You kept learning.
    </p>

    <div className="hr" />

    <h2>💡 Remember</h2>

    <p style={{ fontSize: 18, lineHeight: 1.6 }}>
      The courage came from you.
      <br />
      The confidence came from you.
      <br />
      The power to learn, grow, and ask for help has always been inside you.
    </p>

    <p style={{ fontWeight: 700, fontSize: 18 }}>
      RSA simply helped you discover it.
    </p>

    <button className="btn btnPrimary" onClick={restart} type="button">
      Return Home
    </button>
  </main>
)}
       </main>
  
);
}



