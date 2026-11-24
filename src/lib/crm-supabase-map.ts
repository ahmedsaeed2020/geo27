/**
 * Maps the live Supabase CRM (public.leads / deals / activities / crm_users / crm_settings)
 * onto the Doc shapes the DIGIT CRM screens already read. Missing tables stay empty.
 */
import type { Doc } from "@/lib/adapter";

export const CRM_APP_ROLES = ["admin", "manager", "sales"] as const;
export type CrmAppRole = (typeof CRM_APP_ROLES)[number];

/** Screens that have no table yet. They render empty; nothing is invented for them. */
export const CRM_TABLE_GAPS = [
  "Contact and CRM Organization (people and companies beyond the lead's own name, phone, email and company)",
  "DIGIT CRM Commission, DIGIT CRM Commission Statement, DIGIT CRM Commission Line",
  "DIGIT CRM Forecast",
  "DIGIT CRM Campaign Spend",
] as const;

const UI_STATUS: Record<string, string> = { new: "New", contacted: "Contacted", qualified: "Qualified", unqualified: "Unqualified" };
const DB_STATUS: Record<string, "new" | "contacted" | "qualified" | "unqualified"> = {
  New: "new", Contacted: "contacted", Nurture: "contacted", Qualified: "qualified", Converted: "qualified", Unqualified: "unqualified", Junk: "unqualified",
};

export type LeadRow = { id: string; name: string; phone: string | null; email: string | null; company: string | null; source: string; attribution: unknown; consent?: boolean; status: string; reason?: string; owner: string | null; created_at: string; first_response_at?: string | null; market?: string | null };
export type DealRow = { id: string; lead_id: string; value: number; expected_close_date: string | null; owner: string | null; stage: string; reason: string; created_at: string; stage_changed_at?: string };
export type ActivityRow = { id: string; type: string; lead_id: string | null; deal_id: string | null; owner: string; status: string; outcome: string; due_at: string | null; created_at: string };
export type UserRow = { user_id: string; email: string; role: string; active: boolean; market?: string | null };
export type SettingsRow = { sla_hours: number; stages: string[] };

export type CrmSnapshot = { leads: LeadRow[]; deals: DealRow[]; activities: ActivityRow[]; users: UserRow[]; settings: SettingsRow; viewerId: string; viewerRole: CrmAppRole | null };

const doc = (doctype: string, name: string, fields: Record<string, unknown>, created: string): Doc => ({
  name, doctype, docstatus: 0, owner: String(fields["lead_owner"] ?? fields["deal_owner"] ?? fields["assigned_to"] ?? ""),
  creation: created, modified: created, __supabase: 1, ...fields,
});

export const uiLeadStatus = (status: string) => UI_STATUS[status] ?? "New";
export const dbLeadStatus = (status: string) => DB_STATUS[status] ?? "new";

const roleName = (role: string) => (role === "admin" ? "System Manager" : role === "manager" ? "Sales Manager" : "Sales User");

export function snapshotToDocs(s: CrmSnapshot): Doc[] {
  const withDeal = new Set(s.deals.map((d) => d.lead_id));
  const leads = s.leads.map((l) => doc("CRM Lead", l.id, {
    first_name: l.name, last_name: "", lead_name: l.name, email: l.email ?? "", mobile_no: l.phone ?? "", phone: l.phone ?? "",
    organization: l.company ?? "", source: l.source || "direct", status: uiLeadStatus(l.status), lead_owner: l.owner ?? "",
    converted: withDeal.has(l.id) ? 1 : 0, custom_market: l.market ?? "sa", custom_attribution: JSON.stringify(l.attribution ?? {}),
    custom_reason: l.reason ?? "", consent: l.consent ? 1 : 0,
  }, l.created_at));
  const companyOf = new Map(s.leads.map((l) => [l.id, l.company ?? ""]));
  const deals = s.deals.map((d) => doc("CRM Deal", d.id, {
    status: d.stage, deal_owner: d.owner ?? "", organization: companyOf.get(d.lead_id) ?? "", deal_value: Number(d.value) || 0,
    expected_deal_value: Number(d.value) || 0, expected_closure_date: d.expected_close_date, custom_lead_id: d.lead_id, custom_reason: d.reason,
  }, d.created_at));
  const stages = s.settings.stages.map((name, i) => doc("CRM Deal Status", name, {
    deal_status: name, type: name === "won" ? "Won" : name === "lost" ? "Lost" : "Open", position: i, probability: name === "won" ? 100 : name === "lost" ? 0 : 20,
  }, s.leads[0]?.created_at ?? new Date().toISOString()));
  const leadStatuses = ["New", "Contacted", "Qualified", "Unqualified"].map((name) => doc("CRM Lead Status", name, { type: name === "Unqualified" ? "Lost" : "Open", custom_label_ar: "" }, s.leads[0]?.created_at ?? new Date().toISOString()));
  const activities = s.activities.map((a) => activityDoc(a));
  const roster = s.users.filter((u) => u.active);
  if (s.viewerRole && s.viewerId && !roster.some((u) => u.user_id === s.viewerId)) roster.push({ user_id: s.viewerId, email: s.viewerId, role: s.viewerRole, active: true });
  const users = roster.map((u) => doc("User", u.user_id, {
    email: u.email, enabled: 1, full_name: u.email, roles: [{ role: roleName(u.role) }],
  }, new Date().toISOString()));
  const settings = doc("FCRM Settings", "FCRM Settings", { custom_first_response_hours: s.settings.sla_hours, custom_pipelines: s.settings.stages.join("\n") }, new Date().toISOString());
  return [...leads, ...deals, ...stages, ...leadStatuses, ...activities, ...users, settings];
}

function activityDoc(a: ActivityRow): Doc {
  const refDt = a.lead_id ? "CRM Lead" : "CRM Deal";
  const ref = a.lead_id ?? a.deal_id ?? "";
  const open = a.status !== "done";
  if (a.type === "call") return doc("CRM Call Log", a.id, { status: open ? "Initiated" : "Completed", type: a.type, note: a.outcome, reference_doctype: refDt, reference_docname: ref, receiver: a.owner, duration: 0 }, a.created_at);
  if (a.type === "note") return doc("FCRM Note", a.id, { title: a.outcome, content: a.outcome, reference_doctype: refDt, reference_docname: ref }, a.created_at);
  return doc("CRM Task", a.id, {
    title: a.outcome, description: a.outcome, status: open ? "Todo" : "Done", reference_doctype: refDt, reference_docname: ref,
    assigned_to: a.owner, due_date: a.due_at, custom_activity_type: a.type,
  }, a.created_at);
}

/** Sales see their own leads. Manager and admin see every lead the server already returned (RLS applied market/all). */
export function visibleLeads(leads: Doc[], viewer: { id: string; role: CrmAppRole | null }): Doc[] {
  if (viewer.role === "sales") return leads.filter((l) => l["lead_owner"] === viewer.id);
  if (viewer.role === "manager" || viewer.role === "admin") return leads;
  return [];
}

export function leadWrite(d: Doc): { id?: string; name: string; phone: string | null; email: string | null; company: string | null; source: string; consent: boolean; status: "new" | "contacted" | "qualified" | "unqualified"; reason: string } {
  const email = String(d["email"] ?? "");
  const id = /^[0-9a-f-]{36}$/i.test(d.name) ? d.name : undefined;
  return {
    ...(id ? { id } : {}), name: String(d["lead_name"] || d["first_name"] || "Lead"), phone: String(d["mobile_no"] || d["phone"] || "") || null,
    email: email.includes("@") ? email : null, company: String(d["organization"] ?? "") || null, source: String(d["source"] || "direct"),
    consent: !!Number(d["consent"]), status: dbLeadStatus(String(d["status"] ?? "New")), reason: String(d["custom_reason"] ?? ""),
  };
}
