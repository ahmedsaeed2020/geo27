/**
 * Default data adapter for this site: the DIGIT CRM screens keep reading the shared adapter,
 * and these functions fill it from Supabase and send user writes back through the CRM server functions.
 * Contacts, organisations, commissions, forecast and campaign spend have no table, so their lists stay empty.
 */
import { adapter, setAdapterCommitHook, silenceAdapterCommit, type Doc } from "@/lib/adapter";
import { switchUser } from "@/lib/session";
import { crmActivity, crmComplete, crmSaveDeal, crmSaveLead, crmSettings, crmWorkspace } from "@/lib/crm.functions";
import { CRM_TABLE_GAPS, leadWrite, snapshotToDocs, type ActivityRow, type CrmSnapshot, type DealRow, type LeadRow, type SettingsRow, type UserRow } from "@/lib/crm-supabase-map";

const LIVE = new Set(["CRM Lead", "CRM Deal", "CRM Task", "CRM Call Log", "FCRM Note", "CRM Organization", "Contact", "CRM Deal Status", "CRM Lead Status", "FCRM Settings"]);
const EMPTY = ["CRM Organization", "Contact", "DIGIT CRM Commission", "DIGIT CRM Commission Statement", "DIGIT CRM Commission Line", "DIGIT CRM Forecast", "DIGIT CRM Campaign Spend"];

let wired = false;
let viewer: { id: string; role: CrmSnapshot["viewerRole"] } = { id: "", role: null };

export function wireCrmSupabase() {
  if (wired) return;
  wired = true;
  setAdapterCommitHook((event) => {
    if (!LIVE.has(event.doctype) || !event.doc?.["__supabase"]) return;
    void push(event.doctype, event.op, event.doc);
  });
}

async function push(doctype: string, op: string, doc: Doc) {
  try {
    if (doctype === "CRM Lead" && op !== "remove") {
      const fields = leadWrite(doc);
      const saved = await crmSaveLead({ data: fields });
      if (!fields.id && saved && typeof saved === "object" && "id" in saved) {
        silenceAdapterCommit(() => {
          adapter.remove("CRM Lead", doc.name);
          adapter.insertDocQuiet("CRM Lead", { ...doc, name: String(saved.id), __supabase: 1 });
          adapter.flush();
        });
      }
    } else if (doctype === "CRM Deal" && op !== "remove") {
      const lead_id = String(doc["custom_lead_id"] ?? "");
      if (!/^[0-9a-f-]{36}$/i.test(lead_id)) return;
      const id = /^[0-9a-f-]{36}$/i.test(doc.name) ? doc.name : undefined;
      await crmSaveDeal({ data: { ...(id ? { id } : {}), lead_id, value: Number(doc["deal_value"]) || 0, expected_close_date: String(doc["expected_closure_date"] || "") || null, stage: String(doc["status"] || "opportunity"), reason: String(doc["custom_reason"] ?? "") } });
    } else if ((doctype === "CRM Task" || doctype === "CRM Call Log" || doctype === "FCRM Note") && op === "insert") {
      const lead_id = doc["reference_doctype"] === "CRM Lead" ? String(doc["reference_docname"] ?? "") : null;
      const deal_id = doc["reference_doctype"] === "CRM Deal" ? String(doc["reference_docname"] ?? "") : null;
      const type = doctype === "CRM Call Log" ? "call" : doctype === "FCRM Note" ? "note" : (String(doc["custom_activity_type"] || "task") as "task");
      await crmActivity({ data: { lead_id, deal_id, type: type === "task" || type === "call" || type === "note" ? type : "task", outcome: String(doc["title"] || doc["content"] || doc["note"] || ""), due_at: doc["due_date"] ? new Date(String(doc["due_date"])).toISOString() : null, status: String(doc["status"]) === "Done" || String(doc["status"]) === "Completed" ? "done" : "open" } });
    } else if (doctype === "FCRM Settings" && op !== "remove") {
      const stages = String(doc["custom_pipelines"] ?? "").split("\n").map((s) => s.trim()).filter(Boolean);
      const hours = Number(doc["custom_first_response_hours"]) || 24;
      if (stages.length) await crmSettings({ data: { sla_hours: hours, stages } });
    } else if (doctype === "CRM Task" && op === "update" && String(doc["status"]) === "Done" && /^[0-9a-f-]{36}$/i.test(doc.name)) {
      await crmComplete({ data: { id: doc.name, outcome: String(doc["title"] ?? "") } });
    }
  } catch (error) {
    console.error("[crm] supabase write failed", error);
  }
}

function asSnapshot(raw: Awaited<ReturnType<typeof crmWorkspace>>): CrmSnapshot {
  const role = raw.role === "admin" || raw.role === "manager" || raw.role === "sales" ? raw.role : null;
  return {
    leads: raw.leads as LeadRow[], deals: raw.deals as DealRow[], activities: raw.activities as ActivityRow[],
    users: raw.users as UserRow[], settings: raw.settings as SettingsRow, viewerId: raw.userId, viewerRole: role,
  };
}

/** Replace the CRM buckets with the signed-in user's rows. Other doctypes are left alone. */
export function applyCrmSnapshot(snapshot: CrmSnapshot) {
  viewer = { id: snapshot.viewerId, role: snapshot.viewerRole };
  const docs = snapshotToDocs(snapshot);
  silenceAdapterCommit(() => {
    for (const dt of [...LIVE, ...EMPTY]) for (const row of adapter.list(dt)) adapter.remove(dt, row.name);
    for (const row of docs) adapter.insertDocQuiet(row.doctype, row);
    adapter.flush();
  });
  if (snapshot.viewerId) switchUser(snapshot.viewerId);
}

export async function syncCrmFromSupabase() {
  wireCrmSupabase();
  const raw = await crmWorkspace();
  applyCrmSnapshot(asSnapshot(raw));
  return viewer;
}

export const crmGaps = CRM_TABLE_GAPS;
