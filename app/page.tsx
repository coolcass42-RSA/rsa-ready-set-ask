"use client";

import { useEffect, useState } from "react";
import CoachSelection, {
  COACHES,
  type CoachId,
} from "./components/CoachSelection";
import AskExperience, {
  type AskDestination,
  type CoachConversationAnswer,
  type CoachTurn,
  type CommunicationStyle,
  type PreparedQuestion,
} from "./components/AskExperience";
import SavedQuestions from "./components/SavedQuestions";
import WelcomeScreen from "./components/WelcomeScreen";
import SplashScreen from "./components/SplashScreen";
import PageEnter from "./components/PageEnter";
import {
  getSavedQuestions,
  markSavedQuestionCompleted,
  saveQuestionForLater,
  type SavedQuestion,
} from "./lib/savedQuestions";

type Step = 4 | 6;

type ActiveQuestionContext = {
  destination: SavedQuestion["destination"];
  communicationStyle: CommunicationStyle;
};

export default function HomePage() {
  const [coachChoice, setCoachChoice] = useState<CoachId | null>(null);
  const [aiTeacherQuestion, setAiTeacherQuestion] = useState("");
  const [braveQuestion, setBraveQuestion] = useState("");
  const [showSplash, setShowSplash] = useState(true);
  const [step, setStep] = useState<Step>(4);
  const [welcomeSeen, setWelcomeSeen] = useState(false);
  const [braveLeaving, setBraveLeaving] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [savedQuestions, setSavedQuestions] = useState<SavedQuestion[]>([]);
  const [showSavedQuestions, setShowSavedQuestions] = useState(false);
  const [activeQuestionContext, setActiveQuestionContext] =
    useState<ActiveQuestionContext | null>(null);
  const [activeSavedQuestionId, setActiveSavedQuestionId] = useState<string | null>(null);
  const [saveNotice, setSaveNotice] = useState<"saved" | "error" | null>(null);

  const coachProfile = COACHES.find((coach) => coach.id === coachChoice);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotionPreference = () => setPrefersReducedMotion(mediaQuery.matches);

    updateMotionPreference();
    mediaQuery.addEventListener("change", updateMotionPreference);

    return () => mediaQuery.removeEventListener("change", updateMotionPreference);
  }, []);

  useEffect(() => {
    setSavedQuestions(getSavedQuestions());
  }, []);

  function refreshSavedQuestions() {
    setSavedQuestions(getSavedQuestions());
  }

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

  function resetJourneyState() {
    setStep(4);
    setCoachChoice(null);
    setAiTeacherQuestion("");
    setBraveQuestion("");
    setBraveLeaving(false);
    setShowSavedQuestions(false);
    setActiveQuestionContext(null);
    setActiveSavedQuestionId(null);
    setSaveNotice(null);
  }

  function restartJourney() {
    resetJourneyState();
  }

  function beginCoachJourney(coach: CoachId) {
    setAiTeacherQuestion("");
    setBraveQuestion("");
    setActiveQuestionContext(null);
    setActiveSavedQuestionId(null);
    setSaveNotice(null);
    setShowSavedQuestions(false);
    setCoachChoice(coach);
    setStep(4);
  }

  function openSavedQuestions() {
    resetJourneyState();
    refreshSavedQuestions();
    setShowSavedQuestions(true);
  }

  function openSavedQuestion(question: SavedQuestion) {
    setCoachChoice(question.selectedCoach.id);
    setAiTeacherQuestion(question.question);
    setBraveQuestion(question.question);
    setActiveQuestionContext({
      destination: question.destination,
      communicationStyle: question.communicationStyle,
    });
    setActiveSavedQuestionId(question.id);
    setSaveNotice(null);
    setBraveLeaving(false);
    setShowSavedQuestions(false);
    setStep(6);
  }

  function finishBraveJourney() {
    if (braveLeaving) return;

    if (activeSavedQuestionId) {
      markSavedQuestionCompleted(activeSavedQuestionId);
      refreshSavedQuestions();
    }

    setBraveLeaving(true);
    window.setTimeout(restartJourney, 420);
  }

  function saveCurrentQuestion() {
    const question = (braveQuestion || aiTeacherQuestion).trim();

    if (!question || !activeQuestionContext || !coachProfile) {
      setSaveNotice("error");
      return;
    }

    const result = saveQuestionForLater({
      question,
      destination: activeQuestionContext.destination,
      communicationStyle: activeQuestionContext.communicationStyle,
      selectedCoach: {
        id: coachProfile.id,
        name: coachProfile.name,
      },
    });

    if (!result) {
      setSaveNotice("error");
      return;
    }

    setActiveSavedQuestionId(result.question.id);
    setSaveNotice("saved");
    refreshSavedQuestions();
  }

  async function getCoachTurn(
    destination: AskDestination,
    voice: CommunicationStyle,
    conversation: CoachConversationAnswer[],
    signal: AbortSignal
  ): Promise<CoachTurn> {
    if (!coachProfile) throw new Error("Choose a coach to continue.");

    const controller = new AbortController();
    const abortRequest = () => controller.abort();
    const requestTimeout = window.setTimeout(abortRequest, 15000);

    signal.addEventListener("abort", abortRequest, { once: true });

    try {
      const response = await fetch("/api/coach", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          coachId: coachProfile.id,
          destination: destination.apiLabel,
          voice,
          conversation,
        }),
      });

      if (!response.ok) {
        throw new Error("Unable to continue the coaching conversation.");
      }

      const data = (await response.json()) as Partial<CoachTurn>;
      const turn: CoachTurn = {
        acknowledgement: String(data.acknowledgement ?? "").trim(),
        question: String(data.question ?? "").trim(),
        readyToDraft: Boolean(data.readyToDraft),
        closing: String(data.closing ?? "").trim(),
      };

      if (
        !turn.acknowledgement ||
        (!turn.readyToDraft && !turn.question) ||
        (turn.readyToDraft && !turn.closing)
      ) {
        throw new Error("The coaching response was incomplete.");
      }

      return turn;
    } finally {
      window.clearTimeout(requestTimeout);
      signal.removeEventListener("abort", abortRequest);
    }
  }

  async function getTeacherQuestion(
    voice: CommunicationStyle,
    destination: AskDestination,
    coachingConversation: CoachConversationAnswer[],
    signal: AbortSignal
  ) {
    setAiTeacherQuestion("");
    const controller = new AbortController();
    const abortRequest = () => controller.abort();
    const requestTimeout = window.setTimeout(abortRequest, 15000);

    signal.addEventListener("abort", abortRequest, { once: true });

    try {
      const res = await fetch("/api/teacher", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          voice,
          coachingConversation,
          coachId: coachProfile?.id,
          destination: destination.apiLabel,
        }),
      });

      if (!res.ok) throw new Error("Unable to generate the question.");
      const data = await res.json();
      const question = String(data.question || "").trim();
      if (!question) throw new Error("The generated question was empty.");

      setAiTeacherQuestion(question);
      return question;
    } finally {
      window.clearTimeout(requestTimeout);
      signal.removeEventListener("abort", abortRequest);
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
      <PageEnter key="welcome">
        <WelcomeScreen onBegin={() => setWelcomeSeen(true)} />
      </PageEnter>
    </main>
  );
}
if (!coachChoice || !coachProfile) {
  if (showSavedQuestions) {
    return (
      <main className="card savedQuestionsPage">
        <PageEnter key="saved-questions">
          <SavedQuestions
            questions={savedQuestions}
            onBack={() => setShowSavedQuestions(false)}
            onChanged={refreshSavedQuestions}
            onListen={playVoice}
            onReady={openSavedQuestion}
          />
        </PageEnter>
      </main>
    );
  }

  return (
    <main className="card coachSelectionPage">
      <PageEnter key="coach-selection">
        <CoachSelection
          onSelect={beginCoachJourney}
          onOpenSaved={openSavedQuestions}
          savedCount={savedQuestions.length}
        />
      </PageEnter>
    </main>
  );
}
  const teacherScreenKey = [
    "teacher",
    step,
    coachChoice,
    activeSavedQuestionId ?? "new",
  ].join("-");

  return (
    <main
      className={
        step === 6
          ? `card bravePageShell${braveLeaving ? " bravePageLeaving" : ""}`
          : step === 4
            ? "card askPageShell"
            : "card"
      }
    >
      <PageEnter key={teacherScreenKey}>
      {step === 4 && (
        <AskExperience
          coach={coachProfile}
          onCoachTurn={getCoachTurn}
          onGenerate={getTeacherQuestion}
          onListen={playVoice}
          onReady={(prepared: PreparedQuestion) => {
            setBraveQuestion(prepared.question);
            setActiveQuestionContext({
              destination: {
                id: prepared.destination.id,
                label: prepared.destination.label,
              },
              communicationStyle: prepared.communicationStyle,
            });
            setActiveSavedQuestionId(null);
            setSaveNotice(null);
            setStep(6);
          }}
          onRestart={restartJourney}
        />
      )}

      {step === 6 && (
        <section className="braveExperience" aria-labelledby="brave-title">
          <div className="braveContent">
            <div className="braveMain">
              <div className="bravePrimary">
            <div className="braveSequence braveSequenceLabel">
              <span className="bravePill">RSA <span aria-hidden="true">•</span> Brave</span>
            </div>

            <div className="braveHero">
              <h1
                id="brave-title"
                className="braveTitle braveSequence braveSequenceTitle"
              >
                BRAVE.
              </h1>

              <svg
                className="braveSpark"
                viewBox="0 0 1200 260"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <defs>
                  <linearGradient id="finalBraveGold" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#ffdf7a" stopOpacity="0" />
                    <stop offset="24%" stopColor="#f6b72b" stopOpacity="0.7" />
                    <stop offset="72%" stopColor="#ffb000" />
                    <stop offset="100%" stopColor="#fff4bf" stopOpacity="0.2" />
                  </linearGradient>
                  <radialGradient id="finalBraveStarCore">
                    <stop offset="0%" stopColor="#ffffff" />
                    <stop offset="36%" stopColor="#fff4bf" />
                    <stop offset="100%" stopColor="#f6b72b" stopOpacity="0" />
                  </radialGradient>
                  <filter id="finalBraveGlow" x="-80%" y="-80%" width="260%" height="260%">
                    <feGaussianBlur stdDeviation="5" result="blur" />
                    <feMerge>
                      <feMergeNode in="blur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                <path
                  className="braveSparkTrail braveSparkTrailSoft"
                  pathLength="1"
                  d="M 55 188 C 330 176 690 146 1155 94"
                />
                <path
                  className="braveSparkTrail braveSparkTrailFine"
                  pathLength="1"
                  d="M 62 202 C 370 176 730 151 1150 108"
                />
                <path
                  className="braveSparkTrail braveSparkTrailCore"
                  pathLength="1"
                  d="M 58 194 C 344 177 704 148 1152 100"
                />

                <g className="braveSparkParticles">
                  <circle cx="315" cy="171" r="2.5" />
                  <circle cx="470" cy="160" r="1.8" />
                  <circle cx="620" cy="139" r="2.2" />
                  <circle cx="780" cy="132" r="1.6" />
                  <circle cx="925" cy="105" r="2.5" />
                  <circle cx="1040" cy="88" r="1.7" />
                </g>

                <g
                  className={`braveSparkHead${
                    prefersReducedMotion ? " braveSparkHeadReduced" : ""
                  }`}
                  filter="url(#finalBraveGlow)"
                  transform={prefersReducedMotion ? "translate(1152 100)" : undefined}
                >
                  <g className="braveSparkHeartbeat">
                    <circle r="24" fill="url(#finalBraveStarCore)" />
                    <circle r="7" fill="#ffffff" />
                    <path d="M -29 0 H 29 M 0 -29 V 29" stroke="#fff4bf" strokeWidth="2" />
                  </g>
                  {!prefersReducedMotion && (
                    <animateMotion
                      begin="2.52s"
                      dur="2.05s"
                      fill="freeze"
                      calcMode="spline"
                      keyTimes="0;1"
                      keySplines="0.22 1 0.36 1"
                      path="M 58 194 C 344 177 704 148 1152 100"
                    />
                  )}
                </g>
              </svg>
            </div>

            <div className="braveMessage braveSequence braveSequenceMessage">
              <h2>You chose courage today.</h2>
              <div className="braveDivider" />
              <p className="braveReflection">
                You slowed down.
                <br />
                You found your words.
                <br />
                Now go use them.
              </p>
              <p className="braveClosing">
                Be Brave.
                <br />
                Ask Anyway.
              </p>
            </div>
              </div>

              <aside
                className="braveQuestionCard braveSequence braveSequenceQuestion"
                aria-labelledby="brave-question-label"
              >
                <p id="brave-question-label" className="braveQuestionLabel">
                  Your question
                </p>
                <blockquote>
                  “{braveQuestion || aiTeacherQuestion}”
                </blockquote>
                <p className="braveQuestionEncouragement">
                  You’ve got the words. Now go use them.
                </p>
              </aside>
            </div>

            <div className="braveActions braveSequence braveSequenceAction">
              <div className="braveSaveIntroduction">
                <strong>Want to keep this for later?</strong>
                <p>You can come back when you’re ready to practice or use it.</p>
              </div>
              <button
                className="braveAction"
                onClick={finishBraveJourney}
                disabled={braveLeaving}
                type="button"
              >
                <span>I’m Going to Ask</span>
                <span className="braveActionArrow" aria-hidden="true">→</span>
              </button>
              <button
                className="braveSaveAction"
                onClick={saveCurrentQuestion}
                disabled={braveLeaving}
                type="button"
              >
                <span aria-hidden="true">☆</span>
                Save for Later
              </button>

              {saveNotice && (
                <div
                  className={`braveSaveNotice${
                    saveNotice === "error" ? " braveSaveNoticeError" : ""
                  }`}
                  role={saveNotice === "error" ? "alert" : "status"}
                  aria-live="polite"
                >
                  <p>
                    {saveNotice === "saved"
                      ? "Saved. Your words will be here when you’re ready."
                      : "These words couldn’t be saved in this browser. Please try again."}
                  </p>
                  {saveNotice === "saved" && (
                    <div>
                      <button type="button" onClick={openSavedQuestions}>
                        Open My Saved Questions
                      </button>
                      <button type="button" onClick={restartJourney}>
                        Return home
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>

            <footer className="braveFooter braveSequence braveSequenceFooter">
              <strong>RSA</strong>
              <span aria-hidden="true" />
              <p>Ready. Set. Ask.</p>
            </footer>
          </div>
        </section>
      )}
      </PageEnter>
    </main>
  );
}
