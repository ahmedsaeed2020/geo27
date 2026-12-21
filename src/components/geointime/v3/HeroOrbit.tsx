import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type MouseEvent,
} from "react";
import { HERO_DUR, HERO_RX, HERO_RY, P, heroThumbPos } from "./landing-v3";

const POS = P.map((_, i) => heroThumbPos(i));

export default function HeroOrbit({
  index,
  onIndex,
}: {
  index: number;
  onIndex: (index: number) => void;
}) {
  const orbitRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const devRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number>(0);
  const copyTimer = useRef<number>(0);
  const swapTimer = useRef<number>(0);
  const paused = useRef(false);
  const hold = useRef(false);
  const indexRef = useRef(index);
  const shownRef = useRef(index);
  const [was, setWas] = useState(-1);
  const [held, setHeld] = useState<number | null>(null);
  const [pausedUi, setPausedUi] = useState(false);
  const [copyIn, setCopyIn] = useState(true);
  const [copy, setCopy] = useState(P[index]!);
  const [deviceLap, setDeviceLap] = useState(!("phone" in P[index]! && P[index]!.phone));
  const [deviceSrc, setDeviceSrc] = useState(P[index]!.screen);
  const [deviceAlt, setDeviceAlt] = useState(`لقطة من GeoInTime: ${P[index]!.tab}`);
  const [swapping, setSwapping] = useState(false);
  const [box, setBox] = useState({ w: 1180, h: 640 });
  indexRef.current = index;

  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stop = () => window.clearInterval(timer.current);
  const auto = () => {
    stop();
    if (reduced() || paused.current || hold.current) return;
    timer.current = window.setInterval(() => onIndex((indexRef.current + 1) % P.length), HERO_DUR);
  };

  useEffect(() => {
    auto();
    return () => {
      stop();
      window.clearTimeout(copyTimer.current);
      window.clearTimeout(swapTimer.current);
    };
    // One 5.2s cycle; hover holds until the pointer leaves the orbit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useLayoutEffect(() => {
    const el = orbitRef.current;
    if (!el) return;
    const measure = () => setBox({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const prev = shownRef.current;
    if (prev === index) return;
    setWas(prev);
    shownRef.current = index;
    const item = P[index]!;
    const instant = reduced() || prev < 0;
    window.clearTimeout(copyTimer.current);
    window.clearTimeout(swapTimer.current);
    if (instant) {
      setCopy(item);
      setCopyIn(true);
      setDeviceLap(!("phone" in item && item.phone));
      setDeviceSrc(item.screen);
      setDeviceAlt(`لقطة من GeoInTime: ${item.tab}`);
      setSwapping(false);
      return;
    }
    setCopyIn(false);
    copyTimer.current = window.setTimeout(() => {
      setCopy(item);
      setCopyIn(true);
    }, 260);
    setSwapping(true);
    swapTimer.current = window.setTimeout(() => {
      setDeviceLap(!("phone" in item && item.phone));
      setDeviceSrc(item.screen);
      setDeviceAlt(`لقطة من GeoInTime: ${item.tab}`);
      setSwapping(false);
    }, 250);
  }, [index]);

  const pick = (next: number) => {
    onIndex(next);
  };

  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    const next = (index + (event.key === "ArrowLeft" ? 1 : -1) + P.length) % P.length;
    pick(next);
    const btn = orbitRef.current?.querySelectorAll<HTMLButtonElement>(".tb")[next];
    btn?.focus();
  };

  const onMove = (event: MouseEvent<HTMLDivElement>) => {
    if (reduced() || !window.matchMedia("(pointer:fine)").matches) return;
    const r = event.currentTarget.getBoundingClientRect();
    const dx = (event.clientX - r.left) / r.width - 0.5;
    const dy = (event.clientY - r.top) / r.height - 0.5;
    if (portalRef.current) portalRef.current.style.translate = `${dx * -10}px ${dy * -10}px`;
    if (devRef.current) devRef.current.style.translate = `${dx * 14}px ${dy * 14}px`;
  };

  const cx = box.w / 2;
  const cy = box.h / 2;
  const ellipse = `M${cx + HERO_RX} ${cy} A ${HERO_RX} ${HERO_RY} 0 1 1 ${cx - HERO_RX} ${cy} A ${HERO_RX} ${HERO_RY} 0 1 1 ${cx + HERO_RX} ${cy}`;
  const prev = was;

  return (
    <>
      <div
        className="orbit2 rv d2"
        id="orbit"
        ref={orbitRef}
        onMouseMove={onMove}
        onMouseLeave={() => {
          hold.current = false;
          setHeld(null);
          auto();
        }}
        onKeyDown={onKey}
      >
        <div className="rings">
          <i />
          <i />
          <i />
          <i />
        </div>
        <div className="disc" />
        <div className="disc2" />
        <svg className="paths" aria-hidden="true" viewBox={`0 0 ${box.w} ${box.h}`}>
          <ellipse className="trk" cx={cx} cy={cy} rx={HERO_RX} ry={HERO_RY} />
          {POS.map((q, i) => {
            const x = cx + q.dx;
            const y = cy + q.dy;
            const L = Math.hypot(q.dx, q.dy);
            const k = (L - 250) / L;
            return (
              <line
                key={P[i]!.n}
                className={`lnk${i === index ? " on" : ""}`}
                x1={x - q.dx * 0.13}
                y1={y - q.dy * 0.13}
                x2={cx + q.dx * (1 - k)}
                y2={cy + q.dy * (1 - k)}
              />
            );
          })}
          <circle className="runner" r="4">
            <animateMotion dur="16s" repeatCount="indefinite" path={ellipse} />
          </circle>
          <circle className="runner" r="3">
            <animateMotion dur="16s" begin="-8s" repeatCount="indefinite" path={ellipse} />
          </circle>
        </svg>
        <div className="portal" id="portal" ref={portalRef}>
          <div id="portalPhotos">
            {P.map((p, i) => {
              const q = POS[i]!;
              const on = i === index;
              return (
                <img
                  key={p.n}
                  className={`ph${on ? " on" : ""}${i === prev && prev !== index ? " was" : ""}`}
                  src={p.photo.src}
                  width={p.photo.width}
                  height={p.photo.height}
                  alt={p.title}
                  loading={i ? "lazy" : undefined}
                  style={{
                    ["--cx" as string]: q.right ? "100%" : "0%",
                    ["--cy" as string]: `${50 + q.dy / 4.7}%`,
                    zIndex: on ? 1 : 0,
                  }}
                />
              );
            })}
          </div>
          <div className="veil" />
          <div className={`copy${copyIn ? " in" : ""}`} id="pcopy" aria-live="polite">
            <div className="no">{copy.n} / 10</div>
            <h3>{copy.title}</h3>
            <div className="chips">
              <span>{copy.a}</span>
              <span className="g">{copy.b}</span>
            </div>
          </div>
        </div>
        <div
          className={`dev${deviceLap ? " lap" : ""}${swapping ? " swap" : ""}`}
          id="dev"
          ref={devRef}
        >
          <img
            src={deviceSrc.src}
            width={deviceSrc.width}
            height={deviceSrc.height}
            alt={deviceAlt}
          />
        </div>
        <div className="tbWrap" id="tbWrap">
          {P.map((p, i) => {
            const q = POS[i]!;
            return (
              <button
                key={p.n}
                type="button"
                className={`tb ${q.right ? "R" : "L"}${i === index ? " on" : ""}${held === i ? " hold" : ""}`}
                style={{
                  left: `calc(50% + ${q.dx.toFixed(0)}px)`,
                  top: `calc(50% + ${q.dy.toFixed(0)}px)`,
                  ["--dur" as string]: `${HERO_DUR}ms`,
                }}
                aria-label={p.tab}
                aria-pressed={i === index}
                onMouseEnter={() => {
                  hold.current = true;
                  setHeld(i);
                  stop();
                  pick(i);
                }}
                onMouseLeave={() => {
                  setHeld(null);
                }}
                onFocus={() => {
                  hold.current = true;
                  setHeld(i);
                  stop();
                  pick(i);
                }}
                onClick={() => pick(i)}
              >
                <svg className="prog" viewBox="0 0 100 100" aria-hidden="true">
                  <circle key={i === index ? `on-${index}` : `off-${i}`} cx="50" cy="50" r="45" />
                </svg>
                <img
                  src={p.photo.src}
                  width={p.photo.width}
                  height={p.photo.height}
                  alt=""
                  loading="lazy"
                />
                <span className="lb">
                  <small>{p.n}</small>
                  {p.tab}
                </span>
              </button>
            );
          })}
        </div>
      </div>
      <div className="heroFoot">
        <button
          type="button"
          className="ctl"
          aria-label="الموقف السابق"
          onClick={() => {
            pick((index - 1 + P.length) % P.length);
            auto();
          }}
        >
          ›
        </button>
        <span>
          <b>{P[index]!.n}</b> / 10
        </span>
        <button
          type="button"
          className="ctl"
          aria-label={pausedUi ? "تشغيل التنقل التلقائي" : "إيقاف التنقل التلقائي"}
          onClick={() => {
            paused.current = !paused.current;
            setPausedUi(paused.current);
            if (paused.current) stop();
            else auto();
          }}
        >
          {pausedUi ? "▶" : "❚❚"}
        </button>
        <button
          type="button"
          className="ctl"
          aria-label="الموقف التالي"
          onClick={() => {
            pick((index + 1) % P.length);
            auto();
          }}
        >
          ‹
        </button>
      </div>
    </>
  );
}
