"use client";

import BravePath from "./BravePath";

type SplashScreenProps = {
  onComplete: () => void;
};

export default function SplashScreen({ onComplete }: SplashScreenProps) {
  return (
    <main className="rsaSignatureSplash">
      <div className="rsaSignatureStage">
        <BravePath />

        <section className="rsaSignatureWords" aria-label="RSA Ready. Set. Ask.">
          <h1 className="rsaSignatureReveal rsaSignatureLogo">RSA</h1>

          <p className="rsaSignatureTagline">
            <span className="rsaSignatureReveal rsaSignatureReady">READY.</span>{" "}
            <strong className="rsaSignatureReveal rsaSignatureSet">SET.</strong>{" "}
            <span className="rsaSignatureReveal rsaSignatureAsk">ASK.</span>
          </p>

          <p className="rsaSignatureReveal rsaSignaturePromise">
            <span>Be Brave.</span>{" "}
            <strong>Ask Anyway.</strong>
          </p>

          <button
            className="rsaSignatureReveal rsaSignatureBegin"
            type="button"
            onClick={onComplete}
          >
            Begin
          </button>
        </section>
      </div>
    </main>
  );
}
