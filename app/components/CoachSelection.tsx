type CoachSelectionProps = {
  onSelect: (coach: "Ray" | "Katy") => void;
};

export default function CoachSelection({
  onSelect,
}: CoachSelectionProps) {
  return (
    <>
      <h2>Who would you like to guide you today?</h2>

      <p className="sub">
        Choose the coach that makes you feel most comfortable.
      </p>

      <div
        className="row"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 16,
          marginTop: 20,
        }}
      >
        <button
          className="btn btnPrimary"
          onClick={() => onSelect("Ray")}
        >
          👨🏾 Coach Ray
          <br />
          <small>Be Brave and ask anyway.</small>
        </button>

        <button
          className="btn btnPrimary"
          onClick={() => onSelect("Katy")}
        >
          👩🏾 Coach Katy
          <br />
          <small>Be Brave and ask anyway.</small>
        </button>
      </div>
    </>
  );
}