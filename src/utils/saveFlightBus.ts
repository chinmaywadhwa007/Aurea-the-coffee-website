export interface SaveFlightEvent {
  id: number;
  startX: number;
  startY: number;
}

type FlightListener = (event: SaveFlightEvent) => void;
type ReceiveListener = () => void;

const flightListeners = new Set<FlightListener>();
const receiveListeners = new Set<ReceiveListener>();

let nextFlightId = 1;
let lastOrigin: { x: number; y: number; ts: number } | null = null;
let trackerInstalled = false;

function recordElementCenter(el: Element | null, fallbackX?: number, fallbackY?: number) {
  const btn = el?.closest?.('button, [role="button"]') ?? el;
  if (btn instanceof HTMLElement) {
    const rect = btn.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      lastOrigin = {
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        ts: Date.now(),
      };
      return;
    }
  }
  if (typeof fallbackX === 'number' && typeof fallbackY === 'number') {
    lastOrigin = { x: fallbackX, y: fallbackY, ts: Date.now() };
  }
}

export function installSaveOriginTracker() {
  if (trackerInstalled || typeof document === 'undefined') return;
  trackerInstalled = true;

  document.addEventListener(
    'pointerdown',
    (e) => {
      recordElementCenter(e.target as Element | null, e.clientX, e.clientY);
    },
    { capture: true, passive: true }
  );

  document.addEventListener(
    'keydown',
    (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        recordElementCenter(document.activeElement);
      }
    },
    { capture: true, passive: true }
  );
}

export function emitSaveFlight(override?: { x: number; y: number }) {
  if (typeof window === 'undefined') return;

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced) {
    emitListReceive();
    return;
  }

  let startX = override?.x;
  let startY = override?.y;

  if (typeof startX !== 'number' || typeof startY !== 'number') {
    if (lastOrigin && Date.now() - lastOrigin.ts < 1500) {
      startX = lastOrigin.x;
      startY = lastOrigin.y;
    } else {
      startX = window.innerWidth * 0.5;
      startY = window.innerHeight * 0.55;
    }
  }

  const event: SaveFlightEvent = {
    id: nextFlightId++,
    startX,
    startY,
  };

  flightListeners.forEach((listener) => listener(event));
}

export function subscribeSaveFlight(listener: FlightListener): () => void {
  installSaveOriginTracker();
  flightListeners.add(listener);
  return () => {
    flightListeners.delete(listener);
  };
}

export function emitListReceive() {
  receiveListeners.forEach((listener) => listener());
}

export function subscribeListReceive(listener: ReceiveListener): () => void {
  receiveListeners.add(listener);
  return () => {
    receiveListeners.delete(listener);
  };
}
