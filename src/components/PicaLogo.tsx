"use client";

import { useId } from "react";

export interface PicaLogoProps {
  className?: string;
  variant?: "gold" | "titanium";
  size?: number;
  decorative?: boolean;
}

/**
 * Simbolo ufficiale PICA: uccello geometrico stilizzato a forma di lancette,
 * composto da 3 poligoni distinti separati da tagli netti di spazio negativo.
 * Proporzioni ricavate fedelmente dal riferimento ufficiale del quadrante PICA.
 */
export function PicaLogo({
  className = "",
  variant = "gold",
  size,
  decorative = true,
}: PicaLogoProps) {
  const uid = useId().replace(/:/g, "");
  const primaryGradId = `pica-grad-main-${uid}`;
  const topWingGradId = `pica-grad-wing-${uid}`;
  const bottomTriGradId = `pica-grad-tri-${uid}`;

  const isGold = variant === "gold";
  const style = size
    ? { width: `${size}px`, height: `${Math.round((size * 108) / 132)}px` }
    : undefined;

  return (
    <svg
      viewBox="0 0 132 108"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={style}
      aria-hidden={decorative ? true : undefined}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : "Emblema PICA"}
    >
      <defs>
        {isGold ? (
          <>
            <linearGradient
              id={primaryGradId}
              x1="4"
              y1="6"
              x2="86"
              y2="98"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#F7E4A6" />
              <stop offset="28%" stopColor="#DEC078" />
              <stop offset="56%" stopColor="#C49C4F" />
              <stop offset="82%" stopColor="#E5C77B" />
              <stop offset="100%" stopColor="#AE863D" />
            </linearGradient>
            <linearGradient
              id={topWingGradId}
              x1="80"
              y1="44"
              x2="130"
              y2="11"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#C9A255" />
              <stop offset="48%" stopColor="#EED48E" />
              <stop offset="100%" stopColor="#F9E9B6" />
            </linearGradient>
            <linearGradient
              id={bottomTriGradId}
              x1="65"
              y1="77"
              x2="103"
              y2="63"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#B48C42" />
              <stop offset="52%" stopColor="#E4C67A" />
              <stop offset="100%" stopColor="#F5DFA0" />
            </linearGradient>
          </>
        ) : (
          <>
            <linearGradient
              id={primaryGradId}
              x1="4"
              y1="6"
              x2="86"
              y2="98"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#ECEFF4" />
              <stop offset="35%" stopColor="#C9CFD8" />
              <stop offset="70%" stopColor="#858C98" />
              <stop offset="100%" stopColor="#B8BFC9" />
            </linearGradient>
            <linearGradient
              id={topWingGradId}
              x1="80"
              y1="44"
              x2="130"
              y2="11"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#949BA7" />
              <stop offset="55%" stopColor="#DCE1E8" />
              <stop offset="100%" stopColor="#F3F5F8" />
            </linearGradient>
            <linearGradient
              id={bottomTriGradId}
              x1="65"
              y1="77"
              x2="103"
              y2="63"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#7E8591" />
              <stop offset="55%" stopColor="#C9CFD8" />
              <stop offset="100%" stopColor="#E5E9F0" />
            </linearGradient>
          </>
        )}
      </defs>

      {/* 1. Poligono principale a sinistra/centro (chevron / ali aperte) */}
      <polygon
        data-pica-poly="1"
        points="2,2 72,39 85,55.5 8,105 48,56"
        fill={`url(#${primaryGradId})`}
      />

      {/* 2. Triangolo allungato in alto a destra (ala superiore / becco) */}
      <polygon
        data-pica-poly="2"
        points="79,36 130,11 90,51"
        fill={`url(#${topWingGradId})`}
      />

      {/* 3. Piccolo triangolo in basso a destra con base inferiore orizzontale */}
      <polygon
        data-pica-poly="3"
        points="65,77 88.5,62 103,77"
        fill={`url(#${bottomTriGradId})`}
      />
    </svg>
  );
}
