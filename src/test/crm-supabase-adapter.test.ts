import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { snapshotToDocs, visibleLeads, type CrmSnapshot } from "@/lib/crm-supabase-map";

const sales = "11111111-1111-4111-8111-111111111111";
const other = "22222222-2222-4222-8222-222222222222";
const manager = "33333333-3333-4333-8333-333333333333";
const captured = "44444444-4444-4444-8444-444444444444";
const owned = "55555555-5555-4555-8555-555555555555";

/** The row contact_crm_capture writes from a landing contact_requests insert. */
const snapshot: CrmSnapshot = {
  leads: [
    { id: captured, name: "Nora", phone: "0500000000", email: "nora@acme.test", company: "Acme", source: "google", attribution: { utm_source: "google", page_path: "/" }, status: "new", owner: sales, created_at: "2026-11-24T09:00:00.000Z", market: "sa" },
    { id: owned, name: "Hana", phone: "0511111111", email: "hana@acme.test", company: "Hana Co", source: "direct", attribution: {}, status: "contacted", owner: other, created_at: "2026-11-24T10:00:00.000Z", market: "sa" },
  ],
  deals: [],
  activities: [],
  users: [
    { user_id: sales, email: "sales@acme.test", role: "sales", active: true, market: "sa" },
    { user_id: manager, email: "manager@acme.test", role: "manager", active: true, market: "sa" },
  ],
  settings: { sla_hours: 24, stages: ["opportunity", "won", "lost"] },
  viewerId: sales,
  viewerRole: "sales",
};

describe("supabase CRM adapter", () => {
  const docs = snapshotToDocs(snapshot);
  const leads = docs.filter((d) => d.doctype === "CRM Lead");

  it("shows a captured landing lead in the digit CRM lead list", () => {
    const row = leads.find((l) => l.name === captured);
    expect(row).toMatchObject({ organization: "Acme", email: "nora@acme.test", mobile_no: "0500000000", source: "google", status: "New", lead_owner: sales, custom_market: "sa" });
    expect(docs.some((d) => d.doctype === "Contact" || d.doctype === "CRM Organization")).toBe(false);
  });

  it("lets sales see only their own leads and lets a manager see the loaded market", () => {
    expect(visibleLeads(leads, { id: sales, role: "sales" }).map((l) => l.name)).toEqual([captured]);
    expect(visibleLeads(leads, { id: other, role: "sales" }).map((l) => l.name)).toEqual([owned]);
    expect(visibleLeads(leads, { id: manager, role: "manager" })).toHaveLength(2);
    expect(visibleLeads(leads, { id: manager, role: null })).toHaveLength(0);
  });

  it("assigns a new landing lead with the market round-robin cursor", () => {
    const sql = readFileSync(path.join(process.cwd(), "drizzle/migrations/0007_auto_assign.sql"), "utf8");
    expect(sql).toContain("round_robin_cursor");
    expect(sql).toContain("role = 'sales' AND market = mk");
    expect(sql).toContain("owner");
    expect(sql).not.toContain("0005_crm_markets");
  });
});
