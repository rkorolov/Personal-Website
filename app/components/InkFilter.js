/** Shared SVG filter that roughens edges so shapes look inked. Render once per page. */
export function InkFilterDefs() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <filter id="ink-rough" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="3" result="noise" />
        <feDisplacementMap in="SourceGraphic" in2="noise" scale="2.2" />
      </filter>
    </svg>
  );
}
