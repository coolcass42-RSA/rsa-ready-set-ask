type CoachIntroProps = {
  coach: "Ray" | "Katy";
  feeling: string;
  onContinue: () => void;
};

const rayMessages: Record<string, string> = {
  Frustrated:
    "Frustration usually means you've been trying. Let's turn that effort into one clear next step.",
  Confused:
    "Confusion is part of learning. Let's find the piece that will help everything make more sense.",
  Overwhelmed:
    "You do not have to solve everything at once. We are only looking for one next step.",
  Okay:
    "You're in a good place to keep moving. Let's make sure you feel ready before you ask.",
  Accomplished:
    "I like hearing that. Let's build on what is already working.",
};

const katyMessages: Record<string, string> = {
  Frustrated:
    "I hear that you're frustrated. Take your time. We can work through one part at a time.",
  Confused:
    "It is okay not to understand everything yet. Let's slow down and find what is missing.",
  Overwhelmed:
    "That can feel like a lot. You do not have to carry all of it at once.",
  Okay:
    "That is a steady place to begin. Let's help you feel even more prepared.",
  Accomplished:
    "That is worth recognizing. Let's keep that good momentum going.",
};

export default function CoachIntro({
  coach,
  feeling,
  onContinue,
}: CoachIntroProps) {
  const isRay = coach === "Ray";
  const coachName = isRay ? "Coach Ray" : "Coach Katy";
  const message = isRay
    ? rayMessages[feeling]
    : katyMessages[feeling];

  return (
    <>
      <div className="pill">{coachName}</div>

      <h2 style={{ marginTop: 18 }}>
        {isRay ? "One brave step at a time." : "Every brave step matters."}
      </h2>

      <p style={{ fontSize: 18, lineHeight: 1.65 }}>
        Thanks for telling me how you feel.
        <br />
        <br />
        {message}
      </p>

      <p style={{ fontWeight: 700, marginTop: 20 }}>
        Be Brave. Ask Anyway.
      </p>

      <button
        className="btn btnPrimary"
        type="button"
        onClick={onContinue}
        style={{ marginTop: 16 }}
      >
        Find My Next Step
      </button>
    </>
  );
}