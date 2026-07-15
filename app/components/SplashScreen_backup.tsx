"use client";

import { useEffect } from "react";

type Props = {
  onComplete: () => void;
};

export default function SplashScreen({ onComplete }: Props) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onComplete();
    }, 4200);

    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
   <div className="rsaSplash">

  <div className="rsaStar">
    ⭐
  </div>

  <div className="rsaPath"></div>

  <div className="rsaLogo">
    <div className="heroS">S</div>

    <h1>RSA</h1>

    <p>READY. SET. ASK.</p>

    <span>Be Brave. Ask Anyway.</span>

    <button className="btn btnPrimary">
      Begin
    </button>

  </div>

</div>
  );
}

















