"use client";

import { useCallback, useSyncExternalStore } from "react";
import type { MemberIdentity } from "@/lib/backend";

/**
 * The member confirmed in this browser tab: Member ID and the contact it was confirmed with. Kept in
 * sessionStorage only (gone when the tab closes, never sent anywhere except with the member's own entry),
 * so students are not asked again for every challenge in one visit. It is a convenience, not a login:
 * the backend checks the Member ID and contact again on every entry.
 */
const KEY = "tg-member";
const EVENT = "tg-member-change";

function read(): MemberIdentity | null {
  try {
    const raw = window.sessionStorage.getItem(KEY);
    if (!raw) return null;
    const v = JSON.parse(raw) as Partial<MemberIdentity>;
    return typeof v.memberId === "string" && typeof v.memberContact === "string" ? { memberId: v.memberId, memberContact: v.memberContact } : null;
  } catch {
    return null;
  }
}

let cache: { raw: string | null; value: MemberIdentity | null } = { raw: null, value: null };
function snapshot(): MemberIdentity | null {
  let raw: string | null = null;
  try {
    raw = window.sessionStorage.getItem(KEY);
  } catch {
    raw = null;
  }
  if (raw !== cache.raw) cache = { raw, value: read() };
  return cache.value;
}

function subscribe(cb: () => void) {
  window.addEventListener(EVENT, cb);
  window.addEventListener("storage", cb);
  return () => {
    window.removeEventListener(EVENT, cb);
    window.removeEventListener("storage", cb);
  };
}

export function rememberMember(m: MemberIdentity) {
  try {
    window.sessionStorage.setItem(KEY, JSON.stringify({ memberId: m.memberId.trim().toUpperCase(), memberContact: m.memberContact.trim() }));
  } catch {
    // Private mode without storage: the check simply runs again next time.
  }
  window.dispatchEvent(new Event(EVENT));
}

export function forgetMember() {
  try {
    window.sessionStorage.removeItem(KEY);
  } catch {
    // ignore
  }
  window.dispatchEvent(new Event(EVENT));
}

/** The confirmed member in this tab, or null. Always null in the static HTML (first render). */
export function useMember(): [MemberIdentity | null, { remember: (m: MemberIdentity) => void; forget: () => void }] {
  const member = useSyncExternalStore(subscribe, snapshot, () => null);
  const remember = useCallback((m: MemberIdentity) => rememberMember(m), []);
  const forget = useCallback(() => forgetMember(), []);
  return [member, { remember, forget }];
}
