"use client";

import type { CSSProperties } from "react";

const TIMING = {
  starStart: 0.8,
  starReveal: 0.72,
  paintStart: 0.8,

  starDuration: 5.6,
  paintDuration: 5.6,

  rsaReveal: 7.05,
  taglineReveal: 7.78,
  promiseReveal: 9.05,
  buttonReveal: 10.15,
} as const;
type SplashScreenProps = {
  onComplete: () => void;
};

/*
  Concept A silhouette:
  wide, inviting beginning
  elegant waist
  confident climb toward the star
*/
const BRAVE_PATH =
  "M 66 520 C 242 526 446 501 432 378 C 423 302 315 282 207 234 C 101 187 124 111 245 72 C 334 43 455 32 522 38";

export default function SplashScreen({
  onComplete,
}: SplashScreenProps) {
  const motionStyle = {
    "--brave-star-start": `${TIMING.starStart}s`,
    "--brave-star-duration": `${TIMING.starDuration}s`,
    "--brave-star-end": `${TIMING.starStart + TIMING.starDuration}s`,
  } as CSSProperties;

  return (
    <main className="braveSplash" style={motionStyle}>
      <div className="braveStage">
        <svg
          className="braveMark"
          viewBox="0 0 580 580"
          aria-label="The RSA Brave Path"
        >
          <defs>
            <linearGradient
  id="bravePathGradient"
  x1="0%"
   y1="0%"
  x2="100%"
  y2="0%"
>
 <stop offset="0%" stopColor="#f6b72b" />
<stop offset="10%" stopColor="#ffb000" />
<stop offset="24%" stopColor="#ff5a1f" />
<stop offset="48%" stopColor="#ff202f" />
<stop offset="72%" stopColor="#ef1728" />
<stop offset="100%" stopColor="#d70724" />
</linearGradient>
            <linearGradient id="braveTailGradient" x1="0%" y1="0%" x2="100%" y2="0%">
  <stop offset="0%" stopColor="#f6b72b" stopOpacity="0" />
  <stop offset="48%" stopColor="#f6b72b" stopOpacity="0.2" />
  <stop offset="78%" stopColor="#ffd76a" stopOpacity="0.58" />
  <stop offset="100%" stopColor="#fff4bf" stopOpacity="0.92" />
</linearGradient>
<radialGradient id="braveStarGradient">
    <stop offset="0%" stopColor="#ffffff"/>
    <stop offset="20%" stopColor="#fff6b0"/>
    <stop offset="55%" stopColor="#ffd24d"/>
    <stop offset="100%" stopColor="#ff9d00"/>
</radialGradient>
            <filter
              id="braveRedGlow"
              x="-60%"
              y="-60%"
              width="220%"
              height="220%"
            >
              <feGaussianBlur stdDeviation="10" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>

            <filter
              id="braveGoldGlow"
              x="-120%"
              y="-120%"
              width="340%"
              height="340%"
            >
              <feGaussianBlur stdDeviation="7" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <mask
  id="braveRevealMask"
  maskUnits="userSpaceOnUse"
  x="0"
  y="0"
  width="580"
  height="580"
>
  <rect
    x="0"
    y="0"
    width="580"
    height="580"
    fill="black"
  />

  <path
    d={BRAVE_PATH}
    pathLength="1"
    fill="none"
    stroke="white"
    strokeWidth="78"
    strokeLinecap="butt"
    strokeLinejoin="round"
    strokeDasharray="1"
    strokeDashoffset="1"
  >
    <animate
      attributeName="stroke-dashoffset"
      begin={`${TIMING.paintStart}s`}
      dur={`${TIMING.paintDuration}s`}
      from="1"
      to="0"
      fill="freeze"
      calcMode="spline"
      keyTimes="0;1"
      keySplines="0.22 1 0.36 1"
    />
  </path>
</mask>
          </defs>

          {/* Soft red atmosphere around the road */}
          {/* Soft atmosphere behind the painted road */}
<g className="bravePaintedPath" mask="url(#braveRevealMask)">
    <path
  className="bravePathGlow"
  d={BRAVE_PATH}
  pathLength="1"
  stroke="url(#bravePathGradient)"
  strokeDasharray="1"
  strokeDashoffset="1"
>
  
</path>

{/* Painterly texture */}
<path
  className="bravePathBrush braveBrushOne"
  d={BRAVE_PATH}
  pathLength="1"
  stroke="url(#bravePathGradient)"
  strokeDasharray="1"
  strokeDashoffset="1"
>
 
</path>


 <path
  className="bravePathBrush braveBrushTwo"
  d={BRAVE_PATH}
  pathLength="1"
  stroke="url(#bravePathGradient)"
/>

{/* Clean final route and star guide */}
<path
  id="braveStarRoute"
  className="bravePathCore"
  d={BRAVE_PATH}
  pathLength="1"
  stroke="url(#bravePathGradient)"
  strokeDasharray="1"
  strokeDashoffset="1"
>

</path>
</g>

         {/* Living gold star */}
<g
  className="braveMovingStar"
  filter="url(#braveGoldGlow)"
  
>
 
  <g opacity="0">
     <animate
  attributeName="opacity"
  begin={`${TIMING.starReveal}s`}
  dur="0.28s"
  from="0"
  to="1"
  fill="freeze"
/>
<path
  className="braveCometTail"
  d="M -46 0 C -31 -6 -17 -4 -4 0 C -17 4 -31 6 -46 0 Z"
  fill="url(#braveTailGradient)"
/>
 
  <g className="braveStarShape">
   <polygon
  className="braveStarOuter"
  fill="url(#braveStarGradient)"
  points="0,-22 5,-6 22,0 5,6 0,22 -5,6 -22,0 -5,-6"
/>

    <polygon
  className="braveStarInner"
  fill="#fff4bf"
  points="0,-11 4,-4 11,0 4,4 0,11 -4,4 -11,0 -4,-4"
/>
<circle
  className="braveStarHalo"
  cx="0"
  cy="0"
  r="10"
  fill="rgba(255, 215, 92, 0.34)"
/>
  </g>
</g>
<circle
  className="braveArrivalPulse"
  cx="0"
  cy="0"
  r="18"
  fill="none"
  stroke="#fff4bf"
  strokeWidth="3"
/>

  <animateMotion
    begin={`${TIMING.starStart}s`}
    dur={`${TIMING.starDuration}s`}
    fill="freeze"
    rotate="0"
    calcMode="spline"
    keyTimes="0;1"
    keySplines="0.22 1 0.36 1"
  >
    <mpath href="#braveStarRoute" />
  </animateMotion>
</g>


        </svg>

<section className="braveWords">
  <h1
    className="braveRevealItem"
    style={{ animationDelay: `${TIMING.rsaReveal}s` }}
  >
    RSA
  </h1>

  <p className="braveTagline">
    <span
      className="braveRevealItem"
      style={{ animationDelay: `${TIMING.taglineReveal}s` }}
    >
      READY.
    </span>{" "}

    <strong
      className="braveRevealItem"
      style={{ animationDelay: `${TIMING.taglineReveal + 0.28}s` }}
    >
      SET.
    </strong>{" "}

    <span
      className="braveRevealItem"
      style={{ animationDelay: `${TIMING.taglineReveal + 0.56}s` }}
    >
      ASK.
    </span>
  </p>

  <p
    className="bravePromise braveRevealItem"
    style={{ animationDelay: `${TIMING.promiseReveal}s` }}
  >
    <span className="bravePromiseGold">Be Brave.</span>{" "}
    <span className="bravePromiseWhite">Ask Anyway.</span>
  </p>

  <button
    className="braveBegin braveRevealItem"
    style={{ animationDelay: `${TIMING.buttonReveal}s` }}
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
