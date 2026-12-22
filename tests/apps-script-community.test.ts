/**
 * WhatsApp Community invitation — SIMULATED Google (tools/apps-script-sim.ts). Fictional people, and a
 * made-up invitation address: the real one is only ever in the project's Script Properties.
 */
import { createAppsScriptSim, type AppsScriptSim } from "../tools/apps-script-sim";
import { beforeEach, describe, expect, it } from "./harness";

const INVITE = "https://chat.whatsapp.com/TESTONLYnotARealInvite";
let sim: AppsScriptSim;

const ask = (over: Record<string, unknown> = {}) =>
  sim.post({ type: "communityInvite", memberId: "TG000001", contact: "+919123450001", guardianConsent: true, website: "", ...over }) as Record<string, unknown>;

beforeEach(() => {
  sim = createAppsScriptSim();
  sim.run("setupTinkerGram");
  sim.state.props.WHATSAPP_COMMUNITY_URL = INVITE;
  const res = sim.post({
    type: "membership", studentName: "Test Student Community", age: 12, guardianName: "Test Parent", guardianEmail: "parent@example.test",
    countryCode: "+91", phone: "91234 50001", city: "Kochi", state: "Kerala", confirmGuardian: true, acceptPolicies: true, website: "", fillMs: 9000,
    submissionKey: "community-test-key-000000000001",
  });
  expect(res).toMatchObject({ ok: true, reference: "TG000001" });
});

describe("WhatsApp Community invitation", () => {
  it("a verified member with consent gets it, and the consent is noted", () => {
    const before = JSON.stringify(sim.rows("membership"));
    expect(ask()).toMatchObject({ ok: true, reference: "TG000001", invite: INVITE });
    expect(String(sim.state.props.COMMUNITY_TG000001)).toContain("2026-12-v2");
    expect(JSON.stringify(sim.rows("membership"))).toBe(before);
  });

  it("no consent, wrong number, unknown ID or bot: refused, and the address is never in the answer", () => {
    const refused = [
      ask({ guardianConsent: false }), ask({ guardianConsent: "true" }), ask({ guardianConsent: undefined }),
      ask({ contact: "+919999999999" }), ask({ memberId: "TG000999" }), ask({ memberId: "" }), ask({ website: "spam" }),
    ];
    refused.forEach((r) => {
      expect(r.ok).toBe(false);
      expect(JSON.stringify(r).includes("whatsapp.com")).toBe(false);
    });
    expect(refused[3].message).toBe(refused[4].message);
    expect(sim.state.props.COMMUNITY_TG000001).toBe(undefined);
  });

  it("verifyMember and the health check never return it", () => {
    const v = sim.post({ type: "verifyMember", memberId: "TG000001", contact: "+919123450001", website: "" });
    expect(v).toMatchObject({ ok: true, verified: true });
    expect(JSON.stringify(v).includes("whatsapp.com")).toBe(false);
    expect(JSON.stringify(sim.get()).includes("whatsapp.com")).toBe(false);
  });

  it("not set, or not a WhatsApp invitation: NOT_READY", () => {
    for (const bad of ["", "https://example.test/x", "javascript:alert(1)"]) {
      sim.state.props.WHATSAPP_COMMUNITY_URL = bad;
      expect(ask()).toMatchObject({ ok: false, code: "NOT_READY" });
    }
  });

  it("guessing is limited like verifyMember", () => {
    for (let i = 0; i < 5; i++) expect(ask({ memberId: `TG00010${i}`, contact: "+919999999999" })).toMatchObject({ code: "NOT_VERIFIED" });
    expect(ask({ memberId: "TG000200", contact: "+919999999999" })).toMatchObject({ code: "RATE_LIMITED" });
  });

  it("the welcome email shows the official contact and not the invitation", () => {
    expect(sim.mail.sent[0].htmlBody).toContain("mailto:admin@tinkergram.org");
    expect(sim.mail.sent[0].body).toContain("+91 94978 40431");
    expect(sim.mail.sent[0].htmlBody.includes("chat.whatsapp.com")).toBe(false);
  });
});
