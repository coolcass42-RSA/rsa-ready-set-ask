import { useState } from "react";

type WelcomeScreenProps = {
  onBegin: () => void;
};

export default function WelcomeScreen({
  onBegin,
}: WelcomeScreenProps) {
  const [leaving, setLeaving] = useState(false);

  function handleBegin() {
    setLeaving(true);

    window.setTimeout(() => {
      onBegin();
    }, 450);
  }

  return (
    <div
      className={leaving ? "welcomeScreen welcomeLeaving" : "welcomeScreen"}
      style={{
        textAlign: "center",
        padding: "28px 8px 12px",
      }}
    >
      <div
        aria-hidden="true"
        style={{
          fontSize: 58,
          lineHeight: 1,
          marginBottom: 18,
        }}
      >
        🛡️
      </div>

      <h1
        className="h1"
        style={{
          fontSize: 48,
          letterSpacing: 2,
          marginBottom: 8,
        }}
      >
        RSA
      </h1>

      <h2 style={{ marginTop: 0 }}>
        Ready. Set. Ask.
      </h2>

      <p
        className="sub"
        style={{
          fontSize: 18,
          lineHeight: 1.6,
          maxWidth: 480,
          margin: "18px auto 0",
        }}
      >
        Find your words. Choose your support.
        Take one brave step.
      </p>

      <p
        style={{
          fontWeight: 800,
          fontSize: 20,
          marginTop: 28,
        }}
      >
        Be Brave. Ask Anyway.
      </p>

      <button
        className="btn btnPrimary"
        type="button"
        onClick={handleBegin}
        disabled={leaving}
        style={{
          marginTop: 24,
          minWidth: 220,
        }}
      >
        {leaving ? "Opening RSA..." : "Begin"}
      </button>
    </div>
  );
}