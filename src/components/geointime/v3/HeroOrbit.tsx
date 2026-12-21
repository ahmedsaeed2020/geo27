import { useEffect, useRef, type KeyboardEvent } from "react";
import { P, V3_PHOTOS, thumbStyle } from "./landing-v3";

export default function HeroOrbit({
  index,
  onIndex,
}: {
  index: number;
  onIndex: (index: number) => void;
}) {
  const timer = useRef<number>(0);
  const paused = useRef(false);
  const indexRef = useRef(index);
  indexRef.current = index;
  const reduced = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const stop = () => window.clearInterval(timer.current);
  const auto = () => {
    stop();
    if (reduced() || paused.current) return;
    timer.current = window.setInterval(() => onIndex((indexRef.current + 1) % P.length), 4200);
  };

  useEffect(() => {
    auto();
    return stop;
    // Keep one 4.2s cycle; hover/focus pause it until the pointer leaves the orbit.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const item = P[index]!;
  const onKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
      event.preventDefault();
      onIndex((index + 1) % P.length);
    }
    if (event.key === "ArrowRight" || event.key === "ArrowUp") {
      event.preventDefault();
      onIndex((index - 1 + P.length) % P.length);
    }
  };

  return (
    <div
      className="orbit rv d2"
      id="orbit"
      onMouseEnter={() => {
        paused.current = true;
        stop();
      }}
      onMouseLeave={() => {
        paused.current = false;
        auto();
      }}
      onKeyDown={onKey}
    >
      <div className="track" />
      <div className="track2" />
      <div
        className="pulseWaves"
        style={{ left: "18%", top: "16%", width: "64%", aspectRatio: "1/1" }}
      >
        <i />
        <i />
        <i />
      </div>
      <div className="stage" id="stage">
        <div id="stagePhotos">
          {P.map((p, i) => (
            <img
              key={p.n}
              className={`ph${i === index ? " on" : ""}`}
              src={p.photo.src}
              width={p.photo.width}
              height={p.photo.height}
              alt={p.title}
              loading={i ? "lazy" : undefined}
            />
          ))}
        </div>
        <div className="shade" />
        <svg className="route" viewBox="0 0 400 400" aria-hidden="true">
          <path d="M300 110 C260 150 300 190 230 215 C170 236 150 270 200 300" />
          <circle cx="300" cy="110" r="7" className="pl" />
          <circle cx="230" cy="215" r="6" />
          <circle cx="200" cy="300" r="9" className="pl" />
        </svg>
        <div className="cap" id="stageCap">
          {item.title}
        </div>
        <div className="chipA" id="chipA">
          {item.a}
        </div>
        <div className="chipB" id="chipB">
          {item.b}
        </div>
        <div className={`device${"phone" in item && item.phone ? "" : " desk"}`} id="device">
          <img
            id="deviceImg"
            src={item.screen.src}
            width={item.screen.width}
            height={item.screen.height}
            alt={`لقطة من GeoInTime: ${item.tab}`}
          />
        </div>
      </div>
      <div id="thumbs">
        {P.map((p, i) => (
          <button
            key={p.n}
            type="button"
            className={`thumb${i === index ? " on" : ""}`}
            style={thumbStyle(i)}
            aria-label={p.tab}
            aria-pressed={i === index}
            onMouseEnter={() => {
              onIndex(i);
              stop();
            }}
            onFocus={() => {
              onIndex(i);
              stop();
            }}
            onClick={() => onIndex(i)}
          >
            <img
              src={p.photo.src}
              width={p.photo.width}
              height={p.photo.height}
              alt=""
              loading="lazy"
            />
            <span className="lbl">{p.tab}</span>
          </button>
        ))}
      </div>
      <button
        type="button"
        className="sat sat1"
        aria-label="التشغيل والمواقع"
        onMouseEnter={() => {
          onIndex(4);
          stop();
        }}
        onClick={() => onIndex(4)}
      >
        <img
          src={V3_PHOTOS.sitesTeams.src}
          width={V3_PHOTOS.sitesTeams.width}
          height={V3_PHOTOS.sitesTeams.height}
          alt=""
        />
        <span>
          التشغيل
          <br />
          والمواقع
        </span>
      </button>
      <button
        type="button"
        className="sat sat2"
        aria-label="العميل والقوى العاملة"
        onMouseEnter={() => {
          onIndex(1);
          stop();
        }}
        onClick={() => onIndex(1)}
      >
        <img
          src={V3_PHOTOS.fieldTeam.src}
          width={V3_PHOTOS.fieldTeam.width}
          height={V3_PHOTOS.fieldTeam.height}
          alt=""
        />
        <span>
          العميل
          <br />
          والقوى العاملة
        </span>
      </button>
      <button
        type="button"
        className="sat sat3"
        aria-label="المهام والتنفيذ"
        onMouseEnter={() => {
          onIndex(5);
          stop();
        }}
        onClick={() => onIndex(5)}
      >
        <img
          src={V3_PHOTOS.tasksExecution.src}
          width={V3_PHOTOS.tasksExecution.width}
          height={V3_PHOTOS.tasksExecution.height}
          alt=""
        />
        <span>
          <b>03</b>المهام
          <br />
          والتنفيذ
        </span>
      </button>
      <div className="dots" id="dots">
        {[0, 1, 2, 3].map((d) => (
          <i key={d} className={d === Math.floor(index / 2.5) ? "on" : ""} />
        ))}
      </div>
    </div>
  );
}
