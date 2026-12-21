import { useEffect, useRef, useState, type MouseEvent } from "react";
import { GEO_WHATSAPP } from "@/content/geointime";
import { P, V3_LOGO } from "./landing-v3";
import HeroOrbit from "./HeroOrbit";
import ConversionRing from "./ConversionRing";
import HrExperience from "./HrExperience";
import ScreensMarquee from "./ScreensMarquee";
import OpsExperience from "./OpsExperience";
import "@/geointime-v3.css";

function Sig() {
  return (
    <span className="sig">
      <i />
      <i />
      <i />
    </span>
  );
}

/** Arabic GeoInTime landing v3 for /, /s and /e. Copy and layout follow design/landing-v3. */
export default function GeoLandingV3() {
  const root = useRef<HTMLDivElement>(null);
  const [scenario, setScenario] = useState(0);
  const item = P[scenario]!;

  useEffect(() => {
    const nodes = root.current?.querySelectorAll(".rv");
    if (!nodes?.length) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      nodes.forEach((el) => el.classList.add("in"));
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in");
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );
    nodes.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, []);

  const jump = (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
    event.preventDefault();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    document
      .getElementById(id)
      ?.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
  };

  return (
    <div className="geo-v3" dir="rtl" ref={root} data-form-cta-ignore>
      <nav>
        <div className="w navin">
          <a href="#top" onClick={jump("top")}>
            <img
              className="logo"
              src={V3_LOGO.src}
              width={V3_LOGO.width}
              height={V3_LOGO.height}
              alt="GeoInTime"
            />
          </a>
          <div className="navlinks">
            <a href="#top" onClick={jump("top")}>
              الحلول
            </a>
            <a href="#ops" onClick={jump("ops")}>
              التشغيل
            </a>
            <a href="#hr" onClick={jump("hr")}>
              الموارد البشرية
            </a>
            <a href="#hr" onClick={jump("hr")}>
              كيف يعمل
            </a>
          </div>
          <a className="btn" href="#demo" onClick={jump("demo")}>
            اطلب عرضك
          </a>
        </div>
      </nav>

      <section
        className="hero wv"
        id="top"
        style={{ ["--wvx" as string]: "15%", ["--wvy" as string]: "45%" }}
      >
        <div className="w heroGrid">
          <div className="heroCopy rv">
            <div className="kicker">
              <Sig />
              GEOINTIME / WORKFORCE OPERATIONS
            </div>
            <h1>
              من حضور فريقك…
              <br />
              إلى <span className="green">رؤية أوضح</span> للعمل.
            </h1>
            <p className="sub">الحضور بداية القصة. التشغيل هو الصورة الكاملة.</p>
            <div className="heroActions">
              <a className="btn" href="#demo" onClick={jump("demo")}>
                <span className="arrow">←</span> جرّب GeoInTime على مشكلة من شغلك
              </a>
              <a className="btn ghost" href="#ops" onClick={jump("ops")}>
                ▶ شاهد النظام
              </a>
            </div>
            <div className="heroNow" aria-live="polite">
              <small id="heroNowNum">{item.n} / 10</small>
              <b id="heroNowTitle">{item.title}</b>
            </div>
          </div>
          <HeroOrbit index={scenario} onIndex={setScenario} />
        </div>
      </section>

      <ConversionRing scenario={scenario} onScenario={setScenario} />
      <HrExperience />
      <ScreensMarquee />
      <OpsExperience />

      <footer>
        <div className="w fin">
          <img
            className="logo"
            src={V3_LOGO.src}
            width={V3_LOGO.width}
            height={V3_LOGO.height}
            alt="GeoInTime"
          />
          <nav>
            <a href="#top" onClick={jump("top")}>
              الحلول
            </a>
            <a href="#ops" onClick={jump("ops")}>
              التشغيل
            </a>
            <a href="#hr" onClick={jump("hr")}>
              الموارد البشرية
            </a>
            <a href={`https://wa.me/${GEO_WHATSAPP}`}>تواصل معنا</a>
          </nav>
          <small>
            <span>منصة متكاملة لإدارة عمليات القوى العاملة</span>
            <span>© 2026 GeoInTime · geointime.com</span>
          </small>
        </div>
      </footer>
    </div>
  );
}
