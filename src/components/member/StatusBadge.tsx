import { CONSENT_STATUS_LABELS, MEMBERSHIP_STATUS_LABELS } from "@/config/membership";

const membershipTone: Record<keyof typeof MEMBERSHIP_STATUS_LABELS, string> = {
  ACTIVE: "bg-success-soft text-success",
  PENDING_EMAIL_VERIFICATION: "bg-sun-soft text-brand-ink",
  PENDING_GUARDIAN_VERIFICATION: "bg-sun-soft text-brand-ink",
  SUSPENDED: "bg-danger-soft text-danger",
  REJECTED: "bg-danger-soft text-danger",
};

const consentTone: Record<keyof typeof CONSENT_STATUS_LABELS, string> = {
  VERIFIED: "bg-success-soft text-success",
  GIVEN: "bg-sun-soft text-brand-ink",
  PENDING: "bg-sun-soft text-brand-ink",
  WITHDRAWN: "bg-danger-soft text-danger",
  REJECTED: "bg-danger-soft text-danger",
};

const base = "inline-flex items-center rounded-full px-2.5 py-0.5 text-[13px] font-extrabold whitespace-nowrap";

export function MembershipBadge({ status }: { status: keyof typeof MEMBERSHIP_STATUS_LABELS }) {
  return <span className={`${base} ${membershipTone[status]}`}>{MEMBERSHIP_STATUS_LABELS[status]}</span>;
}

export function ConsentBadge({ status }: { status: keyof typeof CONSENT_STATUS_LABELS | null }) {
  if (!status) return <span className={`${base} bg-brand-soft text-brand-muted`}>None</span>;
  return <span className={`${base} ${consentTone[status]}`}>{CONSENT_STATUS_LABELS[status]}</span>;
}
