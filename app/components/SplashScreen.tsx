"use client";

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
  "M 74 520 C 250 510, 420 460, 410 350 C 400 255, 225 280, 190 205 C 145 105, 315 70, 500 48";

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
          </defs>

          {/* Soft red atmosphere around the road */}
          <path
            className="bravePathGlow"
            d={BRAVE_PATH}
            pathLength="1"
          />

          {/* Painterly Concept-B texture */}
          <path
            className="bravePathBrush braveBrushOne"
            d={BRAVE_PATH}
            pathLength="1"
          />

          <path
            className="bravePathBrush braveBrushTwo"
            d={BRAVE_PATH}
            pathLength="1"
          />

          {/* Clean final RSA path */}
          <path
            id="braveStarRoute"
            className="bravePathCore"
            d={BRAVE_PATH}
            pathLength="1"
          />

          {/* Living gold star */}
          <g
            className="braveMovingStar"
            filter="url(#braveGoldGlow)"
          >
            <g className="braveStarShape">
              <polygon
                fill="#f6b72b"
                points="0,-26 7,-8 26,0 7,8 0,26 -7,8 -26,0 -7,-8"
              />

              <polygon
                fill="#ffe29a"
                points="0,-15 10,-10 15,0 10,10 0,15 -10,10 -15,0 -10,-10"
              />
            </g>

            <animateMotion
              begin="1.8s"
              dur="5.6s"
              fill="freeze"
              rotate="auto"
              calcMode="spline"
              keyTimes="0;1"
              keySplines="0.42 0 0.18 1"
            >
              <mpath href="#braveStarRoute" />
            </animateMotion>
          </g>
        </svg>

        <section className="braveWords">
          <h1>RSA</h1>

          <p className="braveTagline">
            READY. <strong>SET.</strong> ASK.
          </p>

          <p className="bravePromise">
            Be Brave. Ask Anyway.
          </p>

          <button
            className="braveBegin"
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