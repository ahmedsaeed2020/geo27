import { useEffect, useState } from "react";
import { H, V3_PHOTOS } from "./landing-v3";

export default function HrExperience() {
  const [index, setIndex] = useState(0);
  const [swap, setSwap] = useState(false);
  const [shown, setShown] = useState(0);
  const item = H[shown]!;

  useEffect(() => {
    if (index === shown) return;
    setSwap(true);
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const wait = reduced ? 0 : 220;
    const id = window.setTimeout(() => {
      setShown(index);
      setSwap(false);
    }, wait);
    return () => window.clearTimeout(id);
  }, [index, shown]);

  return (
    <section className="hr wv" id="hr">
      <div className="w">
        <div className="kicker rv">
          <span className="sig">
            <i />
            <i />
            <i />
          </span>
          HR EXPERIENCE
        </div>
        <h2 className="rv d1">
          كل ما يحتاجه HR…
          <br />
          في سياق واحد.
        </h2>
        <p className="lead rv d1">
          من حضور كل فريق إلى قرار واحد. بيانات الموظفين والحضور والطلبات والمستندات في سياق مترابط.
        </p>
        <div className="tabs rv d2" role="tablist" id="hrTabs">
          {H.map((h, i) => (
            <button
              key={h.t}
              type="button"
              className="tab"
              role="tab"
              aria-selected={i === index}
              onClick={() => setIndex(i)}
            >
              {h.t}
              <span>0{i + 1}</span>
            </button>
          ))}
        </div>
        <div className="hrStage rv d2">
          <div className="hrGhost">
            <img
              src={V3_PHOTOS.gitShifts.src}
              width={V3_PHOTOS.gitShifts.width}
              height={V3_PHOTOS.gitShifts.height}
              alt=""
            />
          </div>
          <div className={`hrScr${swap ? " swap" : ""}`} id="hrScr">
            <img
              id="hrImg"
              src={item.img.src}
              width={item.img.width}
              height={item.img.height}
              alt={item.t}
            />
          </div>
          <div className="hrArc" />
          <div className="hrPerson">
            <img
              id="hrPerson"
              src={item.p.src}
              width={item.p.width}
              height={item.p.height}
              alt=""
            />
          </div>
        </div>
        <div className="chain" id="hrChain">
          {["الموظف", "الحضور", "الطلب", "الموافقة"].map((label, i) => (
            <span key={label} style={{ display: "contents" }}>
              <span className={`n${item.on === i ? " on" : ""}`}>{label}</span>
              {i < 3 && <span className="ln" />}
            </span>
          ))}
        </div>
        <p className="hrNote" id="hrNote">
          {item.note}
        </p>
      </div>
    </section>
  );
}
