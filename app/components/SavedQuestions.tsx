"use client";

import { useMemo, useState } from "react";
import type { SavedQuestion } from "../lib/savedQuestions";
import {
  deleteSavedQuestion,
  updateSavedQuestion,
} from "../lib/savedQuestions";
import QuestionPractice from "./QuestionPractice";

type SavedQuestionsProps = {
  questions: SavedQuestion[];
  onBack: () => void;
  onChanged: () => void;
  onListen: (question: string) => void;
  onReady: (question: SavedQuestion) => void;
};

function formatSavedDate(value: string) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export default function SavedQuestions({
  questions,
  onBack,
  onChanged,
  onListen,
  onReady,
}: SavedQuestionsProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [practicingId, setPracticingId] = useState<string | null>(null);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editQuestion, setEditQuestion] = useState("");

  const deleteQuestion = useMemo(
    () => questions.find((question) => question.id === deleteId),
    [deleteId, questions]
  );

  function beginEdit(question: SavedQuestion) {
    setPracticingId(null);
    setEditingId(question.id);
    setEditTitle(question.title ?? "");
    setEditQuestion(question.question);
  }

  function saveEdit(question: SavedQuestion) {
    if (!editQuestion.trim()) return;

    const updated = updateSavedQuestion(question.id, {
      question: editQuestion,
      title: editTitle,
      status: question.status,
    });

    if (updated) {
      setEditingId(null);
      onChanged();
    }
  }

  function confirmDelete() {
    if (!deleteId) return;

    if (deleteSavedQuestion(deleteId)) {
      if (editingId === deleteId) setEditingId(null);
      if (practicingId === deleteId) setPracticingId(null);
      setDeleteId(null);
      onChanged();
    }
  }

  return (
    <section className="savedQuestions" aria-labelledby="saved-questions-title">
      <button className="savedBack" type="button" onClick={onBack}>
        <span aria-hidden="true">←</span> Back to coaches
      </button>

      <header className="savedQuestionsHeader">
        <p>PRIVATE TO YOU</p>
        <h1 id="saved-questions-title">My Saved Questions</h1>
        <span>
          Your words stay on this browser until you’re ready. Nothing here is
          shared with anyone.
        </span>
      </header>

      {questions.length === 0 ? (
        <div className="savedEmpty">
          <span aria-hidden="true">☆</span>
          <h2>No saved questions yet.</h2>
          <p>When you save your words for later, they’ll be waiting here.</p>
          <button type="button" onClick={onBack}>Start a new journey</button>
        </div>
      ) : (
        <div className="savedQuestionList">
          {questions.map((question) => {
            const isEditing = editingId === question.id;
            const isPracticing = practicingId === question.id;

            return (
              <article className="savedQuestionCard" key={question.id}>
                <div className="savedQuestionMeta">
                  <span>{question.destination.label}</span>
                  <span aria-hidden="true">•</span>
                  <span>{question.communicationStyle}</span>
                  <span aria-hidden="true">•</span>
                  <time dateTime={question.createdAt}>
                    {formatSavedDate(question.createdAt)}
                  </time>
                </div>

                {isEditing ? (
                  <div className="savedEdit" aria-label="Edit saved question">
                    <label>
                      Optional title
                      <input
                        value={editTitle}
                        maxLength={80}
                        placeholder="Give these words a name"
                        onChange={(event) => setEditTitle(event.target.value)}
                      />
                    </label>
                    <label>
                      Your words
                      <textarea
                        value={editQuestion}
                        maxLength={800}
                        rows={5}
                        onChange={(event) => setEditQuestion(event.target.value)}
                      />
                    </label>
                    <div className="savedEditActions">
                      <button
                        className="savedButtonPrimary"
                        type="button"
                        disabled={!editQuestion.trim()}
                        onClick={() => saveEdit(question)}
                      >
                        Save changes
                      </button>
                      <button type="button" onClick={() => setEditingId(null)}>
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <>
                    {question.title && <h2>{question.title}</h2>}
                    <blockquote>“{question.question}”</blockquote>
                    <p className="savedCoachLine">
                      Prepared with {question.selectedCoach.name}
                      {question.status === "completed" && (
                        <span>Previously marked ready</span>
                      )}
                    </p>

                    {isPracticing && (
                      <div className="savedPractice">
                        <p>Take your time. Try the words in the way that feels right.</p>
                        <QuestionPractice question={question.question} onListen={onListen} />
                      </div>
                    )}

                    <div className="savedCardActions">
                      <button
                        type="button"
                        aria-expanded={isPracticing}
                        onClick={() => {
                          setEditingId(null);
                          setPracticingId(isPracticing ? null : question.id);
                        }}
                      >
                        {isPracticing ? "Close practice" : "Practice"}
                      </button>
                      <button type="button" onClick={() => beginEdit(question)}>
                        Edit
                      </button>
                      <button
                        className="savedButtonPrimary"
                        type="button"
                        onClick={() => onReady(question)}
                      >
                        I’m Ready to Ask <span aria-hidden="true">→</span>
                      </button>
                      <button
                        className="savedDelete"
                        type="button"
                        onClick={() => setDeleteId(question.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </article>
            );
          })}
        </div>
      )}

      {deleteQuestion && (
        <div className="savedConfirmBackdrop" role="presentation">
          <div
            className="savedConfirm"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="delete-question-title"
            aria-describedby="delete-question-description"
          >
            <p>REMOVE SAVED QUESTION</p>
            <h2 id="delete-question-title">Delete these saved words?</h2>
            <span id="delete-question-description">
              This only removes them from this browser. Nothing is shared.
            </span>
            <div>
              <button className="savedDeleteConfirm" type="button" onClick={confirmDelete}>
                Delete
              </button>
              <button type="button" onClick={() => setDeleteId(null)}>Keep it</button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
