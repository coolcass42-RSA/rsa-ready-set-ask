import type { CommunicationStyle } from "../components/AskExperience";
import type { CoachId } from "../components/CoachSelection";

export const SAVED_QUESTIONS_STORAGE_KEY = "rsa.savedQuestions.v1";

export type SavedQuestionStatus = "saved" | "completed";

export type SavedDestination = {
  id: "teacher" | "counselor" | "coach" | "parent" | "principal";
  label: string;
};

export type SavedCoach = {
  id: CoachId;
  name: string;
};

export type SavedQuestion = {
  id: string;
  question: string;
  destination: SavedDestination;
  communicationStyle: CommunicationStyle;
  selectedCoach: SavedCoach;
  createdAt: string;
  title?: string;
  status: SavedQuestionStatus;
};

export type NewSavedQuestion = Omit<
  SavedQuestion,
  "id" | "createdAt" | "status"
>;

const DESTINATIONS = new Set([
  "teacher",
  "counselor",
  "coach",
  "parent",
  "principal",
]);
const STYLES = new Set([
  "Direct",
  "Confident",
  "Reflective",
  "Respectful",
  "Honest",
]);
const COACHES = new Set(["Ray", "Jill", "Marty", "Katy"]);

function isSavedQuestion(value: unknown): value is SavedQuestion {
  if (!value || typeof value !== "object") return false;

  const item = value as Partial<SavedQuestion>;
  return (
    typeof item.id === "string" &&
    typeof item.question === "string" &&
    item.question.trim().length > 0 &&
    !!item.destination &&
    typeof item.destination.label === "string" &&
    DESTINATIONS.has(item.destination.id ?? "") &&
    STYLES.has(item.communicationStyle ?? "") &&
    !!item.selectedCoach &&
    typeof item.selectedCoach.name === "string" &&
    COACHES.has(item.selectedCoach.id ?? "") &&
    typeof item.createdAt === "string" &&
    !Number.isNaN(Date.parse(item.createdAt)) &&
    (item.title === undefined || typeof item.title === "string") &&
    (item.status === "saved" || item.status === "completed")
  );
}

function storage(): Storage | null {
  if (typeof window === "undefined") return null;

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

function writeSavedQuestions(items: SavedQuestion[]): boolean {
  const localStorage = storage();
  if (!localStorage) return false;

  try {
    localStorage.setItem(SAVED_QUESTIONS_STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    return false;
  }
}

function normalize(value: string) {
  return value.trim().replace(/\s+/g, " ").toLocaleLowerCase();
}

function duplicateKey(item: NewSavedQuestion | SavedQuestion) {
  return [
    normalize(item.question),
    item.destination.id,
    item.communicationStyle,
    item.selectedCoach.id,
  ].join("|");
}

function createId() {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }

  return `rsa-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function getSavedQuestions(): SavedQuestion[] {
  const localStorage = storage();
  if (!localStorage) return [];

  try {
    const raw = localStorage.getItem(SAVED_QUESTIONS_STORAGE_KEY);
    if (!raw) return [];

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .filter(isSavedQuestion)
      .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt));
  } catch {
    return [];
  }
}

export function saveQuestionForLater(
  input: NewSavedQuestion
): { question: SavedQuestion; created: boolean } | null {
  const current = getSavedQuestions();
  const key = duplicateKey(input);
  const duplicate = current.find((item) => duplicateKey(item) === key);

  if (duplicate) {
    if (duplicate.status === "saved") {
      return { question: duplicate, created: false };
    }

    const restored: SavedQuestion = { ...duplicate, status: "saved" };
    const next = current.map((item) =>
      item.id === duplicate.id ? restored : item
    );

    if (!writeSavedQuestions(next)) return null;
    return { question: restored, created: false };
  }

  const question: SavedQuestion = {
    ...input,
    question: input.question.trim(),
    title: input.title?.trim() || undefined,
    id: createId(),
    createdAt: new Date().toISOString(),
    status: "saved",
  };

  if (!writeSavedQuestions([question, ...current])) return null;
  return { question, created: true };
}

export function updateSavedQuestion(
  id: string,
  updates: Pick<SavedQuestion, "question" | "status"> & { title?: string }
): SavedQuestion | null {
  const current = getSavedQuestions();
  let updated: SavedQuestion | null = null;

  const next = current.map((item) => {
    if (item.id !== id) return item;

    updated = {
      ...item,
      question: updates.question.trim(),
      title: updates.title?.trim() || undefined,
      status: updates.status,
    };
    return updated;
  });

  if (!updated || !writeSavedQuestions(next)) return null;
  return updated;
}

export function markSavedQuestionCompleted(id: string): boolean {
  const current = getSavedQuestions();
  const item = current.find((question) => question.id === id);
  if (!item) return false;

  return !!updateSavedQuestion(id, {
    question: item.question,
    title: item.title,
    status: "completed",
  });
}

export function deleteSavedQuestion(id: string): boolean {
  const current = getSavedQuestions();
  const next = current.filter((item) => item.id !== id);
  if (next.length === current.length) return false;

  return writeSavedQuestions(next);
}
