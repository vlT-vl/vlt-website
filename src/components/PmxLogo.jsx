import React, { useId } from "react";
import "../css/pmxlogo.css";

export const PMX_X1 = "M137.9 34.1c-10.5 0-19.7 1.9-28.5 5.7-8.6 3.8-16.2 8.9-22.9 15.6l170 186.4L426.1 55.3c-6.7-6.7-14.3-11.8-23.4-15.6-8.3-3.8-18-5.7-28-5.7-10.5 0-20.5 2.2-29.4 6.2-9.2 4-16.7 10-23.7 17l-65.2 72.2-66-72.2c-6.7-7-14.3-12.9-23.7-17-8.3-4-18.3-6.1-28.8-6.1M256.4 270l-170 186.7c6.7 6.5 14.3 11.8 22.9 15.6 8.9 3.8 18.1 5.7 28 5.7 11 0 20.5-2.4 29.4-6.2 9.4-4.3 17.5-10 24.2-17l65.5-72.2 65.4 72.2c6.7 7 14.3 12.7 23.4 17 8.9 3.8 18.6 6.2 29.4 6.2 10 0 19.7-1.9 28-5.7 9.2-3.8 16.7-9.2 23.4-15.6z";
export const PMX_X2 = "M56 90.1c-10.8.3-21.3 2.4-30.7 6.5-9.7 4-18 9.7-25.3 16.7L129.8 256 0 398.5c7.3 7.3 15.6 12.9 25.3 17.2 9.4 4.3 19.9 6.2 30.7 6.7 11.6-.5 22.4-2.4 32.3-7.3q15-6.9 25.8-18.6l128-140.5-127.9-140.3c-7.8-7.5-16.2-13.7-26.1-18.6-10-4.6-20.5-6.7-32.1-7m399.7 0c-11.6.3-21.8 2.4-31.8 7-10 4.8-18.6 11-26.1 18.6L270.4 256l127.4 140.6q11.25 11.7 26.1 18.6c10 4.8 20.2 6.7 31.8 7.3 11.6-.5 21.5-2.4 31-6.7 10.2-4.3 18-10 25.3-17.2L382.5 256 512 113.3c-7.3-7-15.1-12.7-25.3-16.7-9.4-4.1-19.4-6.2-31-6.5";
const TERMINAL_TEXT = Array.from("pmxtools");

export function PmxLogoArt({ idPrefix }) {
  const id = (name) => `${idPrefix}-${name}`;
  return (
    <>
      <defs>
        <linearGradient id={id("titlebar")} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#515a64" />
          <stop offset="1" stopColor="#3e4650" />
        </linearGradient>
        <linearGradient id={id("body")} x1="0" y1="0" x2="0.82" y2="1">
          <stop offset="0" stopColor="#343c46" />
          <stop offset="1" stopColor="#2a3139" />
        </linearGradient>
        <filter id={id("shadow")} x="-20%" y="-20%" width="140%" height="160%">
          <feDropShadow dx="0" dy="7" stdDeviation="7" floodColor="#000000" floodOpacity="0.55" />
        </filter>
        <filter id={id("soft")} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0" dy="2" stdDeviation="2" floodColor="#000000" floodOpacity="0.75" />
        </filter>
      </defs>
      <g className="pl-term">
        <g filter={`url(#${id("shadow")})`}>
          <rect x="108" y="194" width="808" height="584" rx="45" fill={`url(#${id("body")})`} stroke="#111820" strokeWidth="5" />
          <path d="M153 196H871C895 196 914 215 914 239V294H110V239C110 215 129 196 153 196Z" fill={`url(#${id("titlebar")})`} />
          <path d="M110 294H914" stroke="#1c2229" strokeWidth="2" />
          <path d="M153 198H871" stroke="#737b84" strokeOpacity="0.7" strokeWidth="2" />
          <path d="M112 237V738C112 760 129 776 151 776" fill="none" stroke="#7f8790" strokeOpacity="0.35" strokeWidth="2" />
        </g>
      </g>
      <g filter={`url(#${id("soft")})`}>
        <circle className="pl-dot" style={{ "--d": "0.4s" }} cx="163.5" cy="247.5" r="20.5" fill="#ff672d" stroke="#111111" strokeWidth="1.5" />
        <circle className="pl-dot" style={{ "--d": "0.5s" }} cx="219.5" cy="247.5" r="20.5" fill="#ffdb58" stroke="#111111" strokeWidth="1.5" />
        <circle className="pl-dot" style={{ "--d": "0.6s" }} cx="276.5" cy="247.5" r="20.5" fill="#72ce5d" stroke="#111111" strokeWidth="1.5" />
      </g>
      <g className="pl-prompt">
        <path d="M176 333L203 357.5L176 382" fill="none" stroke="#111820" strokeOpacity="0.8" strokeWidth="17" strokeLinecap="round" strokeLinejoin="round" transform="translate(0 1)" />
        <path d="M176 333L203 357.5L176 382" fill="none" stroke="#f5f5f5" strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" />
      </g>
      <text x="237" y="373" fontFamily="Helvetica Neue,Helvetica,Arial,sans-serif" fontSize="56" fontWeight="400" letterSpacing="1" fill="#f1f1f1" stroke="#111820" strokeWidth="3" paintOrder="stroke fill" filter={`url(#${id("soft")})`}>
        {TERMINAL_TEXT.map((ch, i) => (
          <tspan key={i} className="pl-type" style={{ "--c": i }}>{ch}</tspan>
        ))}
      </text>
      <g transform="translate(600 500) scale(0.4)">
        <g className="pl-pmx">
          <svg viewBox="0 34 512 444" width="1024" height="1024">
            <path d={PMX_X1} style={{ fillRule: "evenodd", clipRule: "evenodd" }} />
            <path d={PMX_X2} style={{ fillRule: "evenodd", clipRule: "evenodd", fill: "#e57000" }} />
          </svg>
        </g>
      </g>
    </>
  );
}

export function PmxLogo({ className = "", speed = 1, at = 0 }) {
  const idPrefix = `pl${useId().replace(/[^a-zA-Z0-9]/g, "")}`;
  return (
    <svg
      className={className}
      viewBox="0 0 1024 1024"
      aria-hidden="true"
      style={{ "--pl-k": speed, "--pl-at": `${at}s` }}
    >
      <PmxLogoArt idPrefix={idPrefix} />
    </svg>
  );
}

export default PmxLogo;
