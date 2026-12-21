import { useState, type MouseEvent } from "react";
import { O } from "./landing-v3";

export default function OpsExperience() {
  const [index, setIndex] = useState(1);
  const item = O[index]!;
  const toDemo = (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById("demo")
      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };
  return (
    <section className="ops wv" id="ops">
      <div className="w">
        <div className="kicker rv">
          <span className="sig">
            <i />
            <i />
            <i />
          </span>
          OPERATIONS EXPERIENCE
        </div>
        <h2 className="rv d1">
          اعرف ماذا يحدث في مواقعك…
          <br />
          <span className="green">قبل ما تتحول المشكلة إلى شكوى.</span>
        </h2>
        <div className="opsTabs rv d2" role="tablist" id="opsTabs">
          {O.map((o, i) => (
            <button
              key={o.t}
              type="button"
              className="tab"
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
            >
              {o.t}
              <span>0{i + 1}</span>
            </button>
          ))}
        </div>
        <div className="opsStage rv d2">
          <img
            className="opsPhoto"
            id="opsPhoto"
            src={item.photo.src}
            width={item.photo.width}
            height={item.photo.height}
            alt=""
          />
          <svg className="net" viewBox="0 0 1200 470" preserveAspectRatio="none" aria-hidden="true">
            <path d="M1100 60 L960 150 L1040 260 L900 330 L760 420" />
            <path d="M960 150 L820 110 L700 190" />
            <path d="M1040 260 L1150 330" />
            <circle cx="1100" cy="60" r="8" className="pl" />
            <circle cx="960" cy="150" r="7" />
            <circle cx="1040" cy="260" r="8" className="pl" />
            <circle cx="900" cy="330" r="7" />
            <circle cx="820" cy="110" r="6" />
            <circle cx="1150" cy="330" r="6" className="pl" />
          </svg>
          <div className={`opsChip${item.bad ? "" : " okc"}`} id="opsChip">
            <i />
            <span id="opsChipT">{item.chip}</span>
          </div>
          <div className="opsDesk">
            <img
              id="opsDesk"
              src={item.desk.src}
              width={item.desk.width}
              height={item.desk.height}
              alt={item.t}
            />
          </div>
          <div className="opsPhone">
            <img
              id="opsPhone"
              src={item.ph.src}
              width={item.ph.width}
              height={item.ph.height}
              alt=""
            />
          </div>
          <div className="opsText">
            <h3 id="opsT">{item.h}</h3>
            <p id="opsB">{item.b}</p>
          </div>
        </div>
        <a className="btn opsCta" href="#demo" onClick={toDemo}>
          <span className="arrow">←</span> شاهد GeoInTime على عملياتك
        </a>
        <div className="vline" />
      </div>
    </section>
  );
}
