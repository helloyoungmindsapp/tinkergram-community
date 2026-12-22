import { siteConfig } from "@/config/site";

/** "Questions? …" with the official email, phone and WhatsApp contact, all clickable. */
export function ContactLine({ className = "", light = false, lead = "Questions?" }: { className?: string; light?: boolean; lead?: string }) {
  const { email, phone, whatsapp } = siteConfig.contact;
  const a = `inline-flex min-h-11 items-center font-bold underline decoration-[3px] underline-offset-4 ${light ? "text-white decoration-sun" : "text-ink decoration-sun hover:decoration-ink"}`;
  return (
    <div className={`flex flex-wrap items-center gap-x-5 text-[16px] ${className}`}>
      <span className="w-full font-display font-extrabold sm:w-auto">{lead}</span>
      <a className={a} href={`mailto:${email}`}>
        {email}
      </a>
      <a className={a} href={phone.href}>
        {phone.label}
      </a>
      <a className={a} href={whatsapp} target="_blank" rel="noopener noreferrer">
        WhatsApp us
        <span className="sr-only"> (opens in a new tab)</span>
      </a>
    </div>
  );
}
