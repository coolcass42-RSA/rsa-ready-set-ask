"use client";

import { useMemo, useState } from "react";
import CoachSelection from "./components/CoachSelection";
import CoachIntro from "./components/CoachIntro";
import WelcomeScreen from "./components/WelcomeScreen";
import SplashScreen from "./components/SplashScreen";
import HomeScreen, {
  
  type SupportPath,
} from "./components/HomeScreen";

type Feeling = "Frustrated" | "Confused" | "Overwhelmed" | "Okay" | "Accomplished";
type NextStep =
  | "TryAgain"
  | "AskTeacher"
  | "Reset"
  | "ReadBook"
  | "ExtraCredit"
  | "Reflect";
type Step = 1 | 2 | 3 | 4 | 5 | 6;
type VoiceChoice = "Direct" | "Confident" | "Reflective";
type CoachChoice = "Ray" | "Katy";

const NEXT_STEP_LABEL: Record<NextStep, string> = {
  TryAgain: "I want to try again from the start.",
  AskTeacher: "I want to ask my teacher for help.",
  Reset: "I need a short reset before continuing.",
  ReadBook: "I want to read a book.",
  ExtraCredit: "Ask teacher for extra credit.",
  Reflect: "Reflection on my work.",
};

export default function HomePage() {
  const [coachChoice, setCoachChoice] = useState<CoachChoice | null>(null);
  const [coachIntroSeen, setCoachIntroSeen] = useState(false);
  const [aiTeacherQuestion, setAiTeacherQuestion] = useState("");
  const [aiTeacherLoading, setAiTeacherLoading] = useState(false);
  const [showSplash, setShowSplash] = useState(true);
  const [step, setStep] = useState<Step>(1);
  const [voiceChoice, setVoiceChoice] = useState<VoiceChoice | null>(null);
  const [feeling, setFeeling] = useState<Feeling | null>(null);
  const [detail, setDetail] = useState("");
  const [welcomeSeen, setWelcomeSeen] = useState(false);
  const [aiText, setAiText] = useState("");
  const [choice, setChoice] = useState<NextStep | null>(null);
  const [supportPath, setSupportPath] =
  useState<SupportPath | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [topic, setTopic] = useState("");
  const [whatITried, setWhatITried] = useState("");
  const [whereImStuck, setWhereImStuck] = useState("");
  const [generatedQuestion, setGeneratedQuestion] = useState("");
  const [whatWentWell, setWhatWentWell] = useState("");
  const [nextTime, setNextTime] = useState("");

  const coachName = coachChoice === "Katy" ? "Coach Katy" : "Coach Ray";

  const nextStepOptions = useMemo(() => {
    if (feeling === "Accomplished") {
      return ["ReadBook", "ExtraCredit", "Reflect"] as NextStep[];
    }
    return ["TryAgain", "AskTeacher", "Reset"] as NextStep[];
  }, [feeling]);

  const title = useMemo(() => {
   if (step === 1) return "Ready.";
if (step === 2 || step === 3) return "Set.";
if (step === 4 || step === 5) return "Ask.";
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
      "Can you show me the next step, and why, then let me try one on my own?"
    );

    return parts.join("\n");
  }, [topic, whatITried, whereImStuck]);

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

      setStep(3);
    } catch (e: any) {
      setError(e?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function restart() {
    setStep(1);
    setCoachChoice(null);
    setCoachIntroSeen(false);
    setFeeling(null);
    setDetail("");
    setAiText("");
    setChoice(null);
    setError(null);
    setLoading(false);
    setTopic("");
    setWhatITried("");
    setWhereImStuck("");
    setGeneratedQuestion("");
    setWhatWentWell("");
    setNextTime("");
    setVoiceChoice(null);
    setAiTeacherQuestion("");
    setSupportPath(null);
  }

  function generateTeacherQuestion() {
    setGeneratedQuestion(teacherQuestion);
  }

  async function getTeacherQuestion(v: VoiceChoice) {
    setAiTeacherLoading(true);
    setAiTeacherQuestion("");

    try {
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
    } catch (err) {
      console.error(err);
      setAiTeacherQuestion(teacherQuestion);
    } finally {
      setAiTeacherLoading(false);
    }
  }
  if (showSplash) {
  return (
    <SplashScreen
      onComplete={() => {
        setShowSplash(false);
        setWelcomeSeen(true);
      }}
    />
  );
}
  if (!welcomeSeen) {
  return (
    <main className="card">
      <WelcomeScreen onBegin={() => setWelcomeSeen(true)} />
    </main>
  );
}

if (!supportPath) {
  return (
    <main className="card">
      <HomeScreen onSelect={setSupportPath} />
    </main>
  );
}

if (supportPath === "Counselor") {
  return (
    <main className="card">
      <div className="pill">❤️ Counselor Support</div>

      <h1 className="h1">Ms. Jill</h1>

      <p className="sub">
        You do not have to carry this alone.
      </p>

      <p style={{ fontSize: 18, lineHeight: 1.6 }}>
        This support path is coming soon. Ms. Jill will help students
        organize their feelings and connect with a counselor or social
        worker on campus.
      </p>

      <button
        className="btn"
        type="button"
        onClick={() => setSupportPath(null)}
      >
        Back to My RSA Team
      </button>
    </main>
  );
}

if (supportPath === "Athletics") {
  return (
    <main className="card">
      <div className="pill">🏆 Athletics Support</div>

      <h1 className="h1">Coach Marty</h1>

      <p className="sub">
        Champions ask for help too.
      </p>

      <p style={{ fontSize: 18, lineHeight: 1.6 }}>
        This support path is coming soon. Coach Marty will help student
        athletes handle pressure, leadership, teamwork, confidence, and
        difficult conversations with their coaches.
      </p>

      <button
        className="btn"
        type="button"
        onClick={() => setSupportPath(null)}
      >
        Back to My RSA Team
      </button>
    </main>
  );
}
  return (
    <main className="card">
      <div className="pill">RSA – Ready. Set. Ask.</div>
      <h1 className="h1" style={{ marginTop: 10 }}>
        {title}
      </h1>
      <p className="sub">A calm check-in to help you slow down and choose your next step.</p>

      <div className="hr" />

      {step === 1 && (
        <CoachSelection
          onSelect={(coach) => {
            setCoachChoice(coach);
            setStep(2);
          }}
        />
      )}

      {step === 2 && coachChoice && (
        <>
          <div className="pill">
            Coach: <b>{coachName}</b>
          </div>

          <div className="hr" />

          <h2 style={{ fontSize: 16, margin: "0 0 8px" }}>
            How are you feeling right now?
          </h2>

          <div
            className="row"
            style={{ gridTemplateColumns: "repeat(2, minmax(0, 1fr))" }}
          >
            {["Frustrated", "Confused", "Overwhelmed", "Okay", "Accomplished"].map(
              (f) => (
                <button
                  key={f}
                  className={`btn ${feeling === f ? "btnSelected" : ""}`}
                  onClick={() => setFeeling(f as Feeling)}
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

{step === 3 && feeling && coachChoice && (
  !coachIntroSeen ? (
  <CoachIntro
    coach={coachChoice}
    feeling={feeling}
    onContinue={() => setCoachIntroSeen(true)}
  />
) : (
          <>
          <div className="pill">
            Feeling: <b>{feeling}</b>
          </div>

          <div className="hr" />

        

          <p style={{ marginTop: 10, lineHeight: 1.5 }}>
            What do you need next?
          </p>

          <h2 style={{ fontSize: 16, margin: "0 0 8px" }}>
            What do you want to do next?
          </h2>

          <div className="row">
            {nextStepOptions.map((k) => (
              <button
                key={k}
                className="btn"
                type="button"
                onClick={() => {
                  if (k === "TryAgain") {
                    restart();
                    return;
                  }

                  setChoice(k);

                  if (k === "AskTeacher") {
                    setStep(4);
                    return;
                  }

                  setStep(4);
                }}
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
)
      )}

      {step === 4 && choice === "AskTeacher" && (
        <>

          <p className="sub">
            Choose the style that feels most like you.
          </p>

          <button
            className="btn"
            type="button"
            onClick={() => {
              setVoiceChoice("Direct");
              getTeacherQuestion("Direct");
              setStep(5);
            }}
          >
            Direct
          </button>

          <button
            className="btn"
            type="button"
            onClick={() => {
              setVoiceChoice("Confident");
              getTeacherQuestion("Confident");
              setStep(5);
            }}
          >
            Confident
          </button>

          <button
            className="btn"
            type="button"
            onClick={() => {
              setVoiceChoice("Reflective");
              getTeacherQuestion("Reflective");
              setStep(5);
            }}
          >
            Reflective
          </button>
        </>
      )}

      {step === 4 && choice === "Reset" && (
        <>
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

          <button className="btn btnPrimary" onClick={() => setStep(3)} type="button">
            Back to options
          </button>

          <button className="btn" onClick={restart} type="button">
            Start over
          </button>
        </>
      )}

      {step === 4 && choice === "Reflect" && (
        <>
          <h2>Reflect.</h2>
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

          <button
            className="btn btnPrimary"
            style={{ marginTop: 12 }}
            onClick={() => setStep(6)}
            type="button"
          >
            Finish
          </button>

          <button className="btn" style={{ marginTop: 12 }} onClick={restart} type="button">
            Start over
          </button>
        </>
      )}

      {step === 4 && choice === "ReadBook" && (
        <>
          <h2>Read.</h2>
          <p style={{ lineHeight: 1.5 }}>
            Nice choice. Pick a book and read for 10 minutes. When you’re done, you can come back and reflect.
          </p>

          <button
            className="btn btnPrimary"
            style={{ marginTop: 12 }}
            onClick={() => setStep(6)}
            type="button"
          >
            Finish
          </button>

          <button className="btn" style={{ marginTop: 12 }} onClick={restart} type="button">
            Start over
          </button>
        </>
      )}

      {step === 4 && choice === "ExtraCredit" && (
        <>
          <h2>Extra Credit.</h2>
          <p style={{ lineHeight: 1.5 }}>
            Ask your teacher what extra credit is available and what the best next step would be.
          </p>

          <button
            className="btn btnPrimary"
            style={{ marginTop: 12 }}
            onClick={() => setStep(6)}
            type="button"
          >
            Finish
          </button>

          <button className="btn" style={{ marginTop: 12 }} onClick={restart} type="button">
            Start over
          </button>
        </>
      )}

      {step === 5 && choice === "AskTeacher" && voiceChoice && (
        <>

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

          

          <h2>🎤 Practice with {coachName}</h2>

          <div className="hr" />

          <button
            className="btn"
            style={{ marginTop: 14 }}
            onClick={() => {}}
            type="button"
          >
            🔇 Use Quiet Practice
          </button>

          <p className="sub">
            Read your question silently or whisper it to yourself. Perfect if you're sitting in class.
          </p>

          <button
            className="btn"
            style={{ marginTop: 14 }}
            onClick={() => playVoice(aiTeacherQuestion || teacherQuestion)}
            type="button"
          >
            🎧 Listen with {coachName}
          </button>

          <p className="sub">
            I’ll read your question first while you follow along. Great with headphones.
          </p>

          <button
            className="btn"
            style={{ marginTop: 14 }}
            onClick={() => playVoice(aiTeacherQuestion || teacherQuestion)}
            type="button"
          >
            🎤 Practice with {coachName}
          </button>

          <p className="sub">
            Practice saying your question before talking to your teacher.
          </p>

          <button
            className="btn btnPrimary"
            type="button"
            onClick={() => setStep(6)}
          >
            I’m ready to ask
          </button>

          <button
            className="btn"
            style={{ marginTop: 12 }}
            onClick={() => setStep(4)}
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
        </>
      )}

 {step === 6 && (
  <>
    <div className="pill">
      🛡 RSA • Brave
    </div>

    <h1
      className="h1"
      style={{
        marginTop: 18,
        fontSize: 52,
        letterSpacing: 2,
      }}
    >
      BRAVE.
    </h1>

    <h2>You chose courage over silence.</h2>

    <div className="hr" />

    <p style={{ fontSize: 20, lineHeight: 1.7 }}>
      You slowed down.
      <br />
      You found your words.
      <br />
      Now go use them.
    </p>

    <h2 style={{ marginTop: 28 }}>
      Be Brave.
      <br />
      Ask Anyway.
    </h2>

    <button
      className="btn btnPrimary"
      onClick={restart}
      type="button"
      style={{ marginTop: 24 }}
    >
      I’m Going to Ask
    </button>
  </>
)}
    </main>
  );
}
