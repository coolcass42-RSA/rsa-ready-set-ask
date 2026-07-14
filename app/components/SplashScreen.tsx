"use client";


const TIMING = {
  starStart: 2.2,
  starReveal: 2.36,
  paintStart: 2.5,

  starDuration: 6.72,
  paintDuration: 6.42,

  rsaReveal: 9.65,
  taglineReveal: 10.35,
  promiseReveal: 11.6,
  buttonReveal: 12.5,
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
  "M 82 520 C 270 520 455 470 395 350 C 350 275 230 270 190 205 C 150 125 315 78 500 54";
;

export default function SplashScreen({
  onComplete,
}: SplashScreenProps) {
  return (
    <main className="braveSplash">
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
  y1="100%"
  x2="100%"
  y2="0%"
>
  <stop offset="0%" stopColor="#ffd65a" />
  <stop offset="10%" stopColor="#ffb000" />
  <stop offset="24%" stopColor="#ff5a1f" />
  <stop offset="48%" stopColor="#ff202f" />
  <stop offset="100%" stopColor="#d70724" />
</linearGradient>
            <linearGradient id="braveTailGradient" x1="0%" y1="0%" x2="100%" y2="0%">
  <stop offset="0%" stopColor="#f6b72b" stopOpacity="0" />
  <stop offset="65%" stopColor="#f6b72b" stopOpacity="0.35" />
  <stop offset="100%" stopColor="#ffe29a" stopOpacity="0.95" />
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
      keySplines="0.42 0 0.18 1"
    />
  </path>
</mask>
          </defs>

          {/* Soft red atmosphere around the road */}
          {/* Soft atmosphere behind the painted road */}
<g mask="url(#braveRevealMask)">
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
 
  <g className="braveStarShape">
    <polygon
      fill="#f6b72b"
      points="0,-20 5,-5 20,0 5,5 0,20 -5,5 -20,0 -5,-5"
    />

    <polygon
      fill="#ffe29a"
      points="0,-12 4,-4 12,0 4,4 0,12 -4,4 -12,0 -4,-4"
    />
  </g>
</g>

  <animateMotion
    begin={`${TIMING.starStart}s`}
    dur={`${TIMING.starDuration}s`}
    fill="freeze"
    rotate="0"
    calcMode="spline"
    keyTimes="0;1"
    keySplines="0.42 0 0.18 1"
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