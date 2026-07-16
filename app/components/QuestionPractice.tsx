type QuestionPracticeProps = {
  question: string;
  onListen: (question: string) => void;
  className?: string;
};

export default function QuestionPractice({
  question,
  onListen,
  className = "",
}: QuestionPracticeProps) {
  return (
    <div className={`askPracticeGrid ${className}`.trim()}>
      <div className="askPracticeCard askPracticeQuiet">
        <span aria-hidden="true">○</span>
        <strong>Quiet practice</strong>
        <p>Read it silently or whisper it once to yourself.</p>
      </div>
      <button
        className="askPracticeCard"
        type="button"
        onClick={() => onListen(question)}
      >
        <span aria-hidden="true">◖</span>
        <strong>Listen first</strong>
        <p>Hear the words once, then make them your own.</p>
      </button>
      <button
        className="askPracticeCard"
        type="button"
        onClick={() => onListen(question)}
      >
        <span aria-hidden="true">◇</span>
        <strong>Practice aloud</strong>
        <p>Say it once before you begin the conversation.</p>
      </button>
    </div>
  );
}
