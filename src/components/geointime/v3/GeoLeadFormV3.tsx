import { useId, useState, type FormEvent } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useHydrated, useLocation } from "@tanstack/react-router";
import { submitLead } from "@/lib/leads.functions";
import { leadSchema } from "@/lib/leads-schema";
import { captureAttribution } from "@/lib/campaign-attribution";
import { useSiteConfig } from "@/components/cms/CmsContext";
import { GEO_COPY } from "@/content/geointime";
import {
  geoMarketFromPath,
  geoWhatsAppUrl,
  isValidGeoPhone,
  normalizeMarketPhone,
} from "@/lib/geointime-lead";
import { P } from "./landing-v3";

type State = { kind: "idle" | "sending" | "error" } | { kind: "success"; whatsapp: string };

/** V3 request card. Same submitLead pipeline as GeoLeadForm; only the layout and the 10-scenario select change. */
export default function GeoLeadFormV3({
  scenario,
  onScenario,
}: {
  scenario: number;
  onScenario: (index: number) => void;
}) {
  const t = GEO_COPY.ar.form;
  const id = useId();
  const forms = useSiteConfig().forms;
  const roleRequired = forms.showJobRole && forms.requireJobRole;
  const saveLead = useServerFn(submitLead);
  const hydrated = useHydrated();
  const market = geoMarketFromPath(useLocation().pathname);
  const [state, setState] = useState<State>({ kind: "idle" });
  const [invalid, setInvalid] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const element = event.currentTarget;
    const form = new FormData(element);
    const read = (key: string) => String(form.get(key) ?? "").trim();
    const name = read("name"),
      company = read("company"),
      rawPhone = read("phone"),
      role = read("role"),
      note = read("note");
    const picked = Number(read("challenge"));
    const fail = (message: string, field: string) => {
      setInvalid(message);
      element.querySelector<HTMLElement>(`[name="${field}"]`)?.focus();
    };
    if (name.length < 2) return fail(t.missingIdentity, "name");
    if (company.length < 2) return fail(t.missingIdentity, "company");
    if (!isValidGeoPhone(rawPhone, market)) return fail(t.badPhone, "phone");
    const phone = market ? normalizeMarketPhone(rawPhone, market)! : rawPhone;
    if (roleRequired && !role) return fail(t.missingRole, "role");
    if (!Number.isInteger(picked) || picked < 0 || picked >= P.length)
      return fail(t.missingChallenge, "challenge");
    if (form.get("consent") !== "on") return fail(t.missingConsent, "consent");
    const item = P[picked]!;
    const parsed = leadSchema.safeParse({
      name,
      company,
      email: "",
      phone,
      interest: `GeoInTime · ${item.tab}`,
      requestType: "demo",
      jobRole: role,
      message: `GeoInTime — ${item.title}${note ? ` · ${note}` : ""}${market ? ` · ${market === "eg" ? "Egypt" : "Saudi Arabia"}` : ""}`,
      locale: "ar",
      pagePath: window.location.pathname,
      product: "",
      department: "",
      topic: "",
      ...captureAttribution(),
      consent: true,
      website: read("website"),
    });
    if (!parsed.success) return fail(t.badPhone, "phone");
    setInvalid(null);
    setState({ kind: "sending" });
    try {
      await saveLead({ data: parsed.data });
      const msg = [`مرحبًا GeoInTime، أنا ${name} من ${company}.`, `التحدي: ${item.tab}`, note]
        .filter(Boolean)
        .join("\n");
      setState({ kind: "success", whatsapp: geoWhatsAppUrl(msg) });
    } catch {
      setState({ kind: "error" });
    }
  }

  if (state.kind === "success") {
    return (
      <form className="form sent" aria-label="ابدأ طلب تجربتك">
        <h3>ابدأ طلب تجربتك</h3>
        <div className="ok" role="status">
          تم حفظ طلبك. افتح واتساب وأرسل الرسالة لفريق GeoInTime.
          <a className="btn" href={state.whatsapp} target="_blank" rel="noopener noreferrer">
            افتح رسالة واتساب
          </a>
        </div>
        <div className="mini">
          نحفظ طلبك لدى فريق GeoInTime. رسالة واتساب لا تُرسل تلقائيًا؛ تراجعها وترسلها بنفسك.
        </div>
      </form>
    );
  }

  return (
    <form
      className="form"
      id="leadForm"
      noValidate
      aria-label="ابدأ طلب تجربتك"
      onSubmit={handleSubmit}
    >
      <h3>ابدأ طلب تجربتك</h3>
      <div className="fields" style={{ display: "grid", gap: 12 }}>
        <input
          id={`${id}-name`}
          name="name"
          placeholder="الاسم الكامل"
          required
          autoComplete="name"
        />
        <div className="phone">
          <input
            id={`${id}-phone`}
            name="phone"
            placeholder="رقم الجوال"
            inputMode="tel"
            required
            autoComplete="tel"
            dir="ltr"
            style={{ textAlign: "right" }}
          />
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
          </svg>
        </div>
        <input
          id={`${id}-company`}
          name="company"
          placeholder="اسم الشركة"
          required
          autoComplete="organization"
        />
        <input
          id={`${id}-role`}
          name="role"
          placeholder="المسمى الوظيفي"
          autoComplete="organization-title"
        />
        <select
          name="challenge"
          id="challenge"
          aria-label="التحدي الأهم"
          value={scenario}
          onChange={(e) => onScenario(Number(e.target.value))}
        >
          {P.map((p, i) => (
            <option key={p.n} value={i}>
              {p.tab} — {p.title}
            </option>
          ))}
        </select>
        <textarea name="note" placeholder="ما التحدي الأهم لفريقك؟" />
        <div className="honey" aria-hidden="true">
          <input name="website" tabIndex={-1} autoComplete="off" />
        </div>
        <label className="consent">
          <input type="checkbox" name="consent" required />
          <span>{t.consent}</span>
        </label>
        {invalid && (
          <p className="err" role="alert">
            {invalid}
          </p>
        )}
        {state.kind === "error" && (
          <p className="err" role="alert">
            {t.error}{" "}
            <a href={geoWhatsAppUrl()} target="_blank" rel="noopener noreferrer">
              WhatsApp
            </a>
          </p>
        )}
        <button className="btn" type="submit" disabled={!hydrated || state.kind === "sending"}>
          {state.kind === "sending" ? t.sending : "أرسل طلب التجربة عبر واتساب"}
        </button>
        <div className="mini">
          نحفظ طلبك لدى فريق GeoInTime. رسالة واتساب لا تُرسل تلقائيًا؛ تراجعها وترسلها بنفسك.
        </div>
      </div>
    </form>
  );
}
