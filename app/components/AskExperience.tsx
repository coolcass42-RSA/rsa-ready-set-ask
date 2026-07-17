"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import QuestionPractice from "./QuestionPractice";
import type { CoachProfile } from "../lib/coaches";

export type CommunicationStyle =
  | "Direct"
  | "Confident"
  | "Reflective"
  | "Respectful"
  | "Honest";

export type AskDestination = {
  id: "teacher" | "counselor" | "coach" | "parent" | "principal";
  label: string;
  apiLabel: string;
  description: string;
  icon: "teacher" | "counselor" | "coach" | "parent" | "principal";
};

export type PreparedQuestion = {
  question: string;
  destination: AskDestination;
  communicationStyle: CommunicationStyle;
};

export type CoachConversationAnswer = {
  prompt: string;
  answer: string;
};

export type CoachTurn = {
  acknowledgement: string;
  question: string;
  readyToDraft: boolean;
  closing: string;
};

const DESTINATIONS: AskDestination[] = [
  {
    id: "teacher",
    label: "Teacher",
    apiLabel: "a teacher",
    description: "I have a question about class.",
    icon: "teacher",
  },
  {
    id: "counselor",
    label: "Counselor",
    apiLabel: "a counselor",
    description: "I need support.",
    icon: "counselor",
  },
  {
    id: "coach",
    label: "Coach",
    apiLabel: "a coach",
    description: "I need guidance.",
    icon: "coach",
  },
  {
    id: "parent",
    label: "Parent",
    apiLabel: "a parent",
    description: "I want to have an important conversation.",
    icon: "parent",
  },
  {
    id: "principal",
    label: "Principal",
    apiLabel: "a principal",
    description: "I have something important to discuss.",
    icon: "principal",
  },
];

const COMMUNICATION_STYLES: Array<{
  name: CommunicationStyle;
  description: string;
}> = [
  {
    name: "Confident",
    description: "Speak with confidence while staying respectful.",
  },
  {
    name: "Respectful",
    description: "Keep the conversation calm and thoughtful.",
  },
  {
    name: "Direct",
    description: "Say it clearly and get to the point.",
  },
  {
    name: "Reflective",
    description: "Explain how you’re feeling and why it matters.",
  },
  {
    name: "Honest",
    description: "Say exactly what you mean in your own words.",
  },
];

type AskPhase =
  | "greeting"
  | "greeting-exit"
  | "who"
  | "who-exit"
  | "how"
  | "how-exit"
  | "coach"
  | "typing"
  | "result";

type ConversationStatus =
  | "idle"
  | "settling"
  | "thinking"
  | "typing"
  | "generating"
  | "error";

type AskCoach = Pick<
  CoachProfile,
  | "id"
  | "name"
  | "title"
  | "cadence"
  | "greeting"
  | "thinkingLabel"
>;

type AskExperienceProps = {
  coach: AskCoach;
  onCoachTurn: (
    destination: AskDestination,
    style: CommunicationStyle,
    conversation: CoachConversationAnswer[],
    signal: AbortSignal
  ) => Promise<CoachTurn>;
  onGenerate: (
    style: CommunicationStyle,
    destination: AskDestination,
    coachingConversation: CoachConversationAnswer[],
    signal: AbortSignal
  ) => Promise<string>;
  onListen: (question: string) => void;
  onReady: (question: PreparedQuestion) => void;
  onRestart: () => void;
};

function CoachPresence({ coach }: { coach: AskCoach }) {
  return (
    <div className="askCoachPresence">
      <span className="askCoachMark" aria-hidden="true">
        {coach.id.slice(0, 1)}
      </span>
      <span>
        <strong>{coach.name}</strong>
        <small>{coach.title}</small>
      </span>
    </div>
  );
}

function ConversationIdentity({ coach }: { coach: AskCoach }) {
  return (
    <header className="askConversationIdentity">
      <span className="askConversationBrand" aria-label="RSA">
        RSA
      </span>
      <span className="askConversationIdentityDivider" aria-hidden="true" />
      <CoachPresence coach={coach} />
    </header>
  );
}

function DestinationIcon({ icon }: { icon: AskDestination["icon"] }) {
  const paths: Record<AskDestination["icon"], string[]> = {
    teacher: [
      "M4 5.5h6.2c1 0 1.8.5 1.8 1.5v12c0-1-1-1.5-1.8-1.5H4v-12Z",
      "M20 5.5h-6.2c-1 0-1.8.5-1.8 1.5v12c0-1 1-1.5 1.8-1.5H20v-12Z",
    ],
    counselor: [
      "M12 21a8.5 8.5 0 1 0 0-17 8.5 8.5 0 0 0 0 17Z",
      "M8 12.5c1.2-2.8 2.5 2.8 4 0s2.8 2.8 4 0",
    ],
    coach: [
      "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18Z",
      "M12 3c-2.2 2.4-3.3 5.4-3.3 9s1.1 6.6 3.3 9M12 3c2.2 2.4 3.3 5.4 3.3 9s-1.1 6.6-3.3 9M3 12h18",
    ],
    parent: [
      "M8.5 11a3 3 0 1 0 0-6 3 3 0 0 0 0 6ZM15.5 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z",
      "M3.5 20c.4-4 2.1-6 5-6s4.6 2 5 6M12.5 20c.3-3.1 1.5-4.7 3.7-4.7 2.3 0 3.6 1.6 4 4.7",
    ],
    principal: [
      "M4 10h16M5.5 10v8M9.8 10v8M14.2 10v8M18.5 10v8M3 19h18",
      "M3.5 8 12 3l8.5 5H3.5Z",
    ],
  };

  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      {paths[icon].map((path) => (
        <path key={path} d={path} />
      ))}
    </svg>
  );
}

function typingDelay(
  character: string,
  index: number,
  cadence: AskCoach["cadence"]
) {
  if (character === "\n") return 320;
  if (/[.!?]/.test(character)) return cadence === "energizing" ? 180 : 280;
  if (/[,;:…]/.test(character)) return cadence === "energizing" ? 75 : 120;
  if (character === " ") return 16;

  const base = {
    grounded: 32,
    warm: 29,
    energizing: 22,
    thoughtful: 35,
  }[cadence];

  return base + (index % 4) * 3;
}

export default function AskExperience({
  coach,
  onCoachTurn,
  onGenerate,
  onListen,
  onReady,
  onRestart,
}: AskExperienceProps) {
  const [phase, setPhase] = useState<AskPhase>("greeting");
  const [destination, setDestination] = useState<AskDestination | null>(null);
  const [style, setStyle] = useState<CommunicationStyle | null>(null);
  const [greetingText, setGreetingText] = useState("");
  const [greetingComplete, setGreetingComplete] = useState(false);
  const [conversationAnswers, setConversationAnswers] = useState<
    CoachConversationAnswer[]
  >([]);
  const [currentPrompt, setCurrentPrompt] = useState("");
  const [studentDraft, setStudentDraft] = useState("");
  const [pendingCoachTurn, setPendingCoachTurn] = useState<
    (CoachTurn & { sequence: number }) | null
  >(null);
  const [typedCoachMessage, setTypedCoachMessage] = useState("");
  const [conversationStatus, setConversationStatus] =
    useState<ConversationStatus>("idle");
  const [conversationError, setConversationError] = useState("");
  const [errorStage, setErrorStage] = useState<"coach" | "generation" | null>(null);
  const [question, setQuestion] = useState("");
  const [typedQuestion, setTypedQuestion] = useState("");
  const root = useRef<HTMLElement>(null);
  const latestStudentMessage = useRef<HTMLDivElement>(null);
  const thinkingIndicator = useRef<HTMLDivElement>(null);
  const currentCoachMessage = useRef<HTMLDivElement>(null);
  const timers = useRef<number[]>([]);
  const mounted = useRef(true);
  const activeRequest = useRef<AbortController | null>(null);
  const scrollAnimation = useRef<number | null>(null);
  const coachSequence = useRef(0);
  const completedCoachSequence = useRef(0);
  const centeredCoachSequence = useRef(0);

  const centerConversationMessage = useCallback((message: HTMLElement | null) => {
    const shell = root.current?.closest<HTMLElement>(".askPageShell");
    if (!shell || !message) return;
    const scrollShell = shell;

    if (scrollAnimation.current !== null) {
      window.cancelAnimationFrame(scrollAnimation.current);
      scrollAnimation.current = null;
    }

    const shellRect = scrollShell.getBoundingClientRect();
    const messageRect = message.getBoundingClientRect();
    const start = scrollShell.scrollTop;
    const desired =
      start +
      messageRect.top -
      shellRect.top -
      (scrollShell.clientHeight - messageRect.height) / 2;
    const end = Math.max(
      0,
      Math.min(desired, scrollShell.scrollHeight - scrollShell.clientHeight)
    );

    if (
      Math.abs(end - start) < 1 ||
      window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ) {
      scrollShell.scrollTop = end;
      return;
    }

    const duration = 300;
    const startedAt = window.performance.now();

    function animate(now: number) {
      const progress = Math.min((now - startedAt) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 4);
      scrollShell.scrollTop = start + (end - start) * eased;

      if (progress < 1) {
        scrollAnimation.current = window.requestAnimationFrame(animate);
      } else {
        scrollAnimation.current = null;
      }
    }

    scrollAnimation.current = window.requestAnimationFrame(animate);
  }, []);

  useEffect(() => {
    mounted.current = true;

    return () => {
      mounted.current = false;
      activeRequest.current?.abort();
      timers.current.forEach(window.clearTimeout);
      if (scrollAnimation.current !== null) {
        window.cancelAnimationFrame(scrollAnimation.current);
      }
    };
  }, []);

  useEffect(() => {
    const shell = root.current?.closest(".askPageShell");
    if (shell) shell.scrollTop = 0;
  }, [phase]);

  useEffect(() => {
    if (phase !== "coach" || conversationAnswers.length === 0) return;

    const frame = window.requestAnimationFrame(() => {
      centerConversationMessage(latestStudentMessage.current);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [centerConversationMessage, conversationAnswers.length, phase]);

  useEffect(() => {
    if (phase !== "coach" || conversationStatus !== "thinking") return;

    const frame = window.requestAnimationFrame(() => {
      centerConversationMessage(thinkingIndicator.current);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [centerConversationMessage, conversationStatus, phase]);

  useEffect(() => {
    if (
      phase !== "coach" ||
      conversationStatus !== "typing" ||
      !typedCoachMessage ||
      !pendingCoachTurn ||
      centeredCoachSequence.current >= pendingCoachTurn.sequence
    ) return;

    centeredCoachSequence.current = pendingCoachTurn.sequence;
    const frame = window.requestAnimationFrame(() => {
      centerConversationMessage(currentCoachMessage.current);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [
    centerConversationMessage,
    conversationStatus,
    pendingCoachTurn,
    phase,
    typedCoachMessage,
  ]);

  useEffect(() => {
    if (
      phase !== "coach" ||
      (conversationStatus !== "idle" && conversationStatus !== "generating") ||
      !typedCoachMessage
    ) return;

    const frame = window.requestAnimationFrame(() => {
      centerConversationMessage(currentCoachMessage.current);
    });
    return () => window.cancelAnimationFrame(frame);
  }, [centerConversationMessage, conversationStatus, phase, typedCoachMessage]);

  useEffect(() => {
    if (phase !== "coach") return;

    function recenterAfterResize() {
      window.requestAnimationFrame(() => {
        if (conversationStatus === "thinking") {
          centerConversationMessage(thinkingIndicator.current);
        } else if (typedCoachMessage) {
          centerConversationMessage(currentCoachMessage.current);
        } else {
          centerConversationMessage(latestStudentMessage.current);
        }
      });
    }

    window.addEventListener("resize", recenterAfterResize);
    return () => window.removeEventListener("resize", recenterAfterResize);
  }, [
    centerConversationMessage,
    conversationStatus,
    phase,
    typedCoachMessage,
  ]);

  useEffect(() => {
    if (phase !== "greeting") return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let index = 0;
    let timer: number | undefined;
    setGreetingText("");
    setGreetingComplete(false);

    if (reducedMotion) {
      setGreetingText(coach.greeting);
      setGreetingComplete(true);
      return;
    }

    function typeGreeting() {
      index += 1;
      setGreetingText(coach.greeting.slice(0, index));

      if (index >= coach.greeting.length) {
        setGreetingComplete(true);
        return;
      }

      timer = window.setTimeout(
        typeGreeting,
        typingDelay(coach.greeting[index - 1], index, coach.cadence)
      );
    }

    timer = window.setTimeout(typeGreeting, 320);
    return () => window.clearTimeout(timer);
  }, [coach.cadence, coach.greeting, phase]);

  useEffect(() => {
    if (conversationStatus !== "typing" || !pendingCoachTurn) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const turn = pendingCoachTurn;
    const body = turn.readyToDraft ? turn.closing : turn.question;
    const fullMessage = [turn.acknowledgement, body]
      .filter(Boolean)
      .join("\n\n");
    const sequence = turn.sequence;
    let index = 0;
    let timer: number | undefined;
    let finishTimer: number | undefined;
    setTypedCoachMessage("");

    function finishCoachMessage() {
      if (completedCoachSequence.current >= sequence) return;
      completedCoachSequence.current = sequence;

      finishTimer = window.setTimeout(() => {
        if (!mounted.current) return;

        if (turn.readyToDraft) {
          void generateFinalMessage(conversationAnswers);
        } else {
          setCurrentPrompt(turn.question);
          setConversationStatus("idle");
        }
      }, reducedMotion ? 0 : 420);
    }

    if (reducedMotion) {
      setTypedCoachMessage(fullMessage);
      finishCoachMessage();
      return () => window.clearTimeout(finishTimer);
    }

    function typeCoachMessage() {
      index += 1;
      setTypedCoachMessage(fullMessage.slice(0, index));

      if (index >= fullMessage.length) {
        finishCoachMessage();
        return;
      }

      timer = window.setTimeout(
        typeCoachMessage,
        typingDelay(fullMessage[index - 1], index, coach.cadence)
      );
    }

    timer = window.setTimeout(typeCoachMessage, 280);

    return () => {
      window.clearTimeout(timer);
      window.clearTimeout(finishTimer);
    };
  }, [coach.cadence, conversationAnswers, conversationStatus, pendingCoachTurn]);

  useEffect(() => {
    if (phase !== "typing" || !question) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let index = 0;
    let typingTimer: number | undefined;

    function finishTyping() {
      typingTimer = window.setTimeout(() => {
        if (mounted.current) setPhase("result");
      }, reducedMotion ? 0 : 500);
    }

    if (reducedMotion) {
      setTypedQuestion(question);
      finishTyping();
      return () => window.clearTimeout(typingTimer);
    }

    function typeNextCharacter() {
      index += 1;
      setTypedQuestion(question.slice(0, index));

      if (index >= question.length) {
        finishTyping();
        return;
      }

      typingTimer = window.setTimeout(
        typeNextCharacter,
        typingDelay(question[index - 1], index, coach.cadence)
      );
    }

    typingTimer = window.setTimeout(typeNextCharacter, 180);
    return () => window.clearTimeout(typingTimer);
  }, [coach.cadence, phase, question]);

  function after(delay: number, action: () => void) {
    const timer = window.setTimeout(action, delay);
    timers.current.push(timer);
  }

  function leaveGreeting() {
    if (!greetingComplete || phase !== "greeting") return;
    setPhase("greeting-exit");
    after(420, () => setPhase("who"));
  }

  function chooseDestination(nextDestination: AskDestination) {
    if (phase !== "who") return;

    setDestination(nextDestination);
    setPhase("who-exit");
    after(520, () => setPhase("how"));
  }

  function chooseStyle(nextStyle: CommunicationStyle) {
    if (phase !== "how" || !destination) return;

    setStyle(nextStyle);
    setPhase("how-exit");
    after(420, () => {
      setPhase("coach");
      void requestCoachTurn(destination, nextStyle, []);
    });
  }

  async function requestCoachTurn(
    activeDestination: AskDestination,
    activeStyle: CommunicationStyle,
    conversation: CoachConversationAnswer[],
    options: { followsStudentMessage?: boolean } = {}
  ) {
    if (activeRequest.current) return;

    const controller = new AbortController();
    activeRequest.current = controller;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const followsStudentMessage = Boolean(options.followsStudentMessage);
    const thinkingDelay = reducedMotion ? 0 : followsStudentMessage ? 340 : 0;
    const minimumListeningTime = reducedMotion ? 0 : followsStudentMessage ? 1500 : 900;

    setConversationStatus(followsStudentMessage ? "settling" : "thinking");
    setConversationError("");
    setErrorStage(null);

    const thinkingTimer = window.setTimeout(() => {
      if (mounted.current && !controller.signal.aborted) {
        setConversationStatus("thinking");
      }
    }, thinkingDelay);
    timers.current.push(thinkingTimer);

    try {
      const [reply] = await Promise.all([
        onCoachTurn(
          activeDestination,
          activeStyle,
          conversation,
          controller.signal
        ),
        new Promise<void>((resolve) => {
          window.setTimeout(resolve, minimumListeningTime);
        }),
      ]);

      if (!mounted.current || controller.signal.aborted) return;

      coachSequence.current += 1;
      setPendingCoachTurn({ ...reply, sequence: coachSequence.current });
      setConversationStatus("typing");
    } catch {
      if (!mounted.current || controller.signal.aborted) return;

      setConversationStatus("error");
      setErrorStage("coach");
      setConversationError(
        `${coach.name} lost the thread for a moment. Your words are still here.`
      );
    } finally {
      if (activeRequest.current === controller) activeRequest.current = null;
    }
  }

  function submitStudentResponse() {
    const answer = studentDraft.trim();
    if (
      conversationStatus !== "idle" ||
      !answer ||
      !currentPrompt ||
      !destination ||
      !style
    ) return;

    const nextConversation = [
      ...conversationAnswers,
      { prompt: currentPrompt, answer },
    ];
    setConversationAnswers(nextConversation);
    setStudentDraft("");
    setCurrentPrompt("");
    setConversationStatus("settling");
    void requestCoachTurn(destination, style, nextConversation, {
      followsStudentMessage: true,
    });
  }

  async function generateFinalMessage(conversation: CoachConversationAnswer[]) {
    if (
      activeRequest.current ||
      !destination ||
      !style ||
      conversation.length < 2
    ) return;

    const controller = new AbortController();
    activeRequest.current = controller;
    setConversationStatus("generating");
    setConversationError("");
    setErrorStage(null);

    try {
      const generatedQuestion = await onGenerate(
        style,
        destination,
        conversation,
        controller.signal
      );

      if (!mounted.current || controller.signal.aborted) return;

      const nextQuestion = generatedQuestion.trim();
      if (!nextQuestion) throw new Error("The generated message was empty.");

      setQuestion(nextQuestion);
      setTypedQuestion("");
      setPhase("typing");
    } catch {
      if (!mounted.current || controller.signal.aborted) return;

      setConversationStatus("error");
      setErrorStage("generation");
      setConversationError(
        "Your words are safe. We just need one more try to put them together."
      );
    } finally {
      if (activeRequest.current === controller) activeRequest.current = null;
    }
  }

  function retryConversation() {
    if (!destination || !style) return;

    if (errorStage === "generation") {
      void generateFinalMessage(conversationAnswers);
      return;
    }

    void requestCoachTurn(destination, style, conversationAnswers);
  }

  function resetConversation() {
    activeRequest.current?.abort();
    activeRequest.current = null;
    setConversationAnswers([]);
    setCurrentPrompt("");
    setStudentDraft("");
    setPendingCoachTurn(null);
    setTypedCoachMessage("");
    setConversationStatus("idle");
    setConversationError("");
    setErrorStage(null);
    setQuestion("");
    setTypedQuestion("");
    centeredCoachSequence.current = 0;
  }

  function changeDestination() {
    resetConversation();
    setDestination(null);
    setStyle(null);
    setPhase("who");
  }

  function changeStyle() {
    resetConversation();
    setStyle(null);
    setPhase("how");
  }

  const isGreetingPhase = phase === "greeting" || phase === "greeting-exit";
  const isWhoPhase = phase === "who" || phase === "who-exit";
  const isHowPhase = phase === "how" || phase === "how-exit";
  const styleArticle = style === "Honest" ? "an" : "a";

  return (
    <section
      ref={root}
      className={`askExperience askPhase-${phase}`}
      aria-live={phase === "result" ? "polite" : "off"}
    >
      {isGreetingPhase && (
        <div className="askStage askGreetingStage">
          <ConversationIdentity coach={coach} />
          <div className="askGreetingMessage" aria-live="polite">
            <p>
              {greetingText}
              {!greetingComplete && <span className="askConversationCursor" />}
            </p>
          </div>
          {greetingComplete && (
            <button className="askGreetingAction" type="button" onClick={leaveGreeting}>
              <span>Let’s Talk</span>
              <span aria-hidden="true">→</span>
            </button>
          )}
        </div>
      )}

      {isWhoPhase && (
        <div className="askStage askWhoStage">
          <ConversationIdentity coach={coach} />
          <header className="askConversationHeader">
            <p className="askEyebrow">ASK.</p>
            <h1>Who are you getting ready to talk to?</h1>
            <p>Choose the person you’re preparing to speak with.</p>
          </header>

          <div className="askDestinationGrid" aria-label="Conversation destination">
            {DESTINATIONS.map((option, index) => {
              const isSelected = destination?.id === option.id;

              return (
                <button
                  key={option.id}
                  className={`askDestinationCard${
                    isSelected ? " askDestinationCardSelected" : ""
                  }`}
                  style={{ animationDelay: `${150 + index * 75}ms` }}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => chooseDestination(option)}
                >
                  <span className="askDestinationIcon">
                    <DestinationIcon icon={option.icon} />
                  </span>
                  <span className="askDestinationCopy">
                    <strong>{option.label}</strong>
                    <span>“{option.description}”</span>
                  </span>
                  <span className="askCardArrow" aria-hidden="true">→</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {isHowPhase && destination && (
        <div className="askStage askHowStage">
          <ConversationIdentity coach={coach} />
          <button
            className="askChosenDestination"
            type="button"
            onClick={changeDestination}
            aria-label={`Change destination from ${destination.label}`}
          >
            <span className="askDestinationIcon">
              <DestinationIcon icon={destination.icon} />
            </span>
            <span>
              <small>Talking to</small>
              <strong>{destination.label}</strong>
            </span>
            <span>Change</span>
          </button>

          <header className="askConversationHeader askHowHeader">
            <p className="askEyebrow">HOW?</p>
            <h1>How do you want to sound?</h1>
            <p>Choose the version that feels most like you.</p>
          </header>

          <div className="askStyleGrid" aria-label="Communication style">
            {COMMUNICATION_STYLES.map((option, index) => {
              const isSelected = style === option.name;

              return (
                <button
                  key={option.name}
                  className={`askStyleCard${isSelected ? " askStyleCardSelected" : ""}`}
                  style={{ animationDelay: `${140 + index * 70}ms` }}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => chooseStyle(option.name)}
                >
                  <span className="askStyleCopy">
                    <strong>{option.name}</strong>
                    <span>{option.description}</span>
                  </span>
                  <span className="askCardArrow" aria-hidden="true">→</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {phase === "coach" && destination && style && (
        <div className="askStage askLiveCoachStage">
          <ConversationIdentity coach={coach} />

          <div className="askLiveTranscript" aria-label={`Conversation with ${coach.name}`}>
            {conversationAnswers.map((turn, index) => (
              <div className="askConversationExchange" key={`${turn.prompt}-${index}`}>
                <p className="askTranscriptCoach">{turn.prompt}</p>
                <div
                  ref={
                    index === conversationAnswers.length - 1
                      ? latestStudentMessage
                      : undefined
                  }
                  className="askTranscriptStudent"
                >
                  <span>You</span>
                  <p>{turn.answer}</p>
                </div>
              </div>
            ))}

            {conversationStatus === "thinking" && (
              <div
                ref={thinkingIndicator}
                className="askCoachThinking"
                role="status"
                aria-live="polite"
              >
                <span>{coach.thinkingLabel}</span>
                <i aria-hidden="true" />
                <i aria-hidden="true" />
                <i aria-hidden="true" />
              </div>
            )}

            {(conversationStatus === "typing" ||
              conversationStatus === "idle" ||
              conversationStatus === "generating") &&
              typedCoachMessage && (
                <div
                  ref={currentCoachMessage}
                  className="askCurrentCoachMessage"
                  aria-live="polite"
                >
                  <p>
                    {typedCoachMessage}
                    {conversationStatus === "typing" && (
                      <span className="askConversationCursor" />
                    )}
                  </p>
                </div>
              )}

            {conversationStatus === "generating" && (
              <div className="askCoachGenerating" role="status" aria-live="polite">
                <span>Finding your words…</span>
                <span className="askBuildSpinner" aria-hidden="true" />
              </div>
            )}

            {conversationStatus === "error" && (
              <div className="askConversationError" role="alert">
                <p>{conversationError}</p>
                <button type="button" onClick={retryConversation}>Try again</button>
              </div>
            )}
          </div>

          {conversationStatus === "idle" && currentPrompt && (
            <div className="askConversationComposer">
              <label htmlFor="ask-conversation-response">
                Your response to {coach.name}
              </label>
              <textarea
                id="ask-conversation-response"
                value={studentDraft}
                onChange={(event) => setStudentDraft(event.target.value.slice(0, 500))}
                rows={4}
                maxLength={500}
                placeholder={`Tell ${coach.name.replace("Coach ", "")} what you’re thinking...`}
              />
              <button
                type="button"
                disabled={!studentDraft.trim()}
                onClick={submitStudentResponse}
                aria-label={`Send response to ${coach.name}`}
              >
                <span>Send</span>
                <span aria-hidden="true">→</span>
              </button>
            </div>
          )}

          {conversationStatus !== "thinking" &&
            conversationStatus !== "settling" &&
            conversationStatus !== "typing" &&
            conversationStatus !== "generating" && (
              <button className="askRestart" type="button" onClick={onRestart}>
                Start this journey over
              </button>
            )}
        </div>
      )}

      {(phase === "typing" || phase === "result") && destination && style && question && (
        <div className="askStage askResultStage">
          <ConversationIdentity coach={coach} />
          <header className="askResultHeader">
            <p className="askEyebrow">YOUR WORDS.</p>
            <h1>Here’s a way to begin.</h1>
            <p>
              For your {destination.label.toLowerCase()}, in {styleArticle} {style.toLowerCase()} voice.
            </p>
          </header>

          <blockquote className="askQuestionCard" aria-label={question}>
            <span aria-hidden="true">
              “{phase === "typing" ? typedQuestion : question}
              {phase === "typing" && <span className="askTypingCursor" />}
              {phase === "result" && "”"}
            </span>
          </blockquote>

          {phase === "result" && (
            <>
              <button
                className="askReadyAction"
                type="button"
                onClick={() =>
                  onReady({
                    question,
                    destination,
                    communicationStyle: style,
                  })
                }
              >
                <span>I’m Ready to Say This</span>
                <span aria-hidden="true">→</span>
              </button>

              <QuestionPractice question={question} onListen={onListen} />

              <div className="askSecondaryActions">
                <button type="button" onClick={changeStyle}>Try another style</button>
                <span aria-hidden="true">•</span>
                <button type="button" onClick={onRestart}>Start this journey over</button>
              </div>
            </>
          )}
        </div>
      )}

      {(phase === "who" || phase === "how") && (
        <button className="askRestart" type="button" onClick={onRestart}>
          Start this journey over
        </button>
      )}
    </section>
  );
}
