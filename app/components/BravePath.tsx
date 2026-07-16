"use client";

import { useId, type CSSProperties } from "react";

export const BRAVE_PATH =
  "M 66 520 C 242 526 446 501 432 378 C 423 302 315 282 207 234 C 101 187 124 111 245 72 C 334 43 455 32 522 38";

type BravePathProps = {
  className?: string;
  title?: string;
};

export default function BravePath({
  className = "",
  title = "The RSA Brave Path",
}: BravePathProps) {
  const id = useId().replaceAll(":", "");
  const revealId = `rsa-path-reveal-${id}`;
  const redGlowId = `rsa-path-red-glow-${id}`;
  const goldGlowId = `rsa-path-gold-glow-${id}`;
  const roadGradientId = `rsa-road-gradient-${id}`;
  const moltenGradientId = `rsa-molten-gradient-${id}`;
  const starGradientId = `rsa-star-gradient-${id}`;
  const tailGradientId = `rsa-tail-gradient-${id}`;

  const motionStyle = {
    "--rsa-brave-path": `path("${BRAVE_PATH}")`,
  } as CSSProperties;

  return (
    <svg
      className={`rsaSignatureMark ${className}`.trim()}
      style={motionStyle}
      viewBox="0 0 580 580"
      role="img"
      aria-label={title}
    >
      <defs>
        <linearGradient id={roadGradientId} x1="0%" y1="100%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f22a34" />
          <stop offset="48%" stopColor="#e91d2d" />
          <stop offset="100%" stopColor="#c80822" />
        </linearGradient>

        <linearGradient id={moltenGradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f6b72b" stopOpacity="0" />
          <stop offset="50%" stopColor="#ffb000" stopOpacity="0.54" />
          <stop offset="100%" stopColor="#fff0ad" stopOpacity="0.95" />
        </linearGradient>

        <linearGradient id={tailGradientId} x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#f6b72b" stopOpacity="0" />
          <stop offset="58%" stopColor="#ffd76a" stopOpacity="0.32" />
          <stop offset="100%" stopColor="#fff4bf" stopOpacity="0.86" />
        </linearGradient>

        <radialGradient id={starGradientId}>
          <stop offset="0%" stopColor="#ffffff" />
          <stop offset="24%" stopColor="#fff8c9" />
          <stop offset="60%" stopColor="#ffd85e" />
          <stop offset="100%" stopColor="#f3a400" />
        </radialGradient>

        <filter id={redGlowId} x="-60%" y="-60%" width="220%" height="220%">
          <feGaussianBlur stdDeviation="8" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <filter id={goldGlowId} x="-140%" y="-140%" width="380%" height="380%">
          <feGaussianBlur stdDeviation="6" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>

        <mask id={revealId} maskUnits="userSpaceOnUse" x="0" y="0" width="580" height="580">
          <rect width="580" height="580" fill="black" />
          <path
            d={BRAVE_PATH}
            pathLength="1"
            fill="none"
            stroke="white"
            strokeOpacity="0"
            strokeWidth="78"
            strokeLinecap="butt"
            strokeLinejoin="round"
            strokeDasharray="1"
            strokeDashoffset="1"
          >
            <animate
              className="rsaSignatureRevealMotion"
              attributeName="stroke-opacity"
              begin="1.6s"
              dur="0.01s"
              from="0"
              to="1"
              fill="freeze"
            />
            <animate
              className="rsaSignatureRevealMotion"
              attributeName="stroke-dashoffset"
              begin="1.6s"
              dur="4.6s"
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

      <g className="rsaSignaturePathPaint" mask={`url(#${revealId})`}>
        <path
          className="rsaSignatureRoadBloom"
          d={BRAVE_PATH}
          fill="none"
          stroke={`url(#${roadGradientId})`}
          filter={`url(#${redGlowId})`}
        />
        <path
          className="rsaSignatureRoadBrush rsaSignatureRoadBrushWide"
          d={BRAVE_PATH}
          fill="none"
          stroke={`url(#${roadGradientId})`}
        />
        <path
          className="rsaSignatureRoadBrush rsaSignatureRoadBrushFine"
          d={BRAVE_PATH}
          fill="none"
          stroke={`url(#${roadGradientId})`}
        />
        <path
          className="rsaSignatureRoadCore"
          d={BRAVE_PATH}
          fill="none"
          stroke={`url(#${roadGradientId})`}
        />
        <path
          className="rsaSignatureMoltenEdge"
          d={BRAVE_PATH}
          pathLength="1"
          fill="none"
          stroke={`url(#${moltenGradientId})`}
        />
      </g>

      <g className="rsaSignatureStarTravel">
        <g className="rsaSignatureStarLight" filter={`url(#${goldGlowId})`}>
          <path
            className="rsaSignatureCometTail"
            d="M -48 0 C -34 -6 -18 -4 -5 0 C -18 4 -34 6 -48 0 Z"
            fill={`url(#${tailGradientId})`}
          />

          <g className="rsaSignatureStarSettle">
            <circle className="rsaSignatureStarHalo" r="17" fill="#ffd75c" />
            <polygon
              className="rsaSignatureStarOuter"
              fill={`url(#${starGradientId})`}
              points="0,-22 5,-6 22,0 5,6 0,22 -5,6 -22,0 -5,-6"
            />
            <polygon
              className="rsaSignatureStarInner"
              fill="#fff8cf"
              points="0,-10 3.5,-3.5 10,0 3.5,3.5 0,10 -3.5,3.5 -10,0 -3.5,-3.5"
            />
          </g>

          <circle className="rsaSignatureArrivalRing" r="18" fill="none" stroke="#fff4bf" />
        </g>

      </g>
    </svg>
  );
}
