import { siteConfig } from "@/config/site";
import { Instagram } from "./glyphs";

/** "Questions? …" with the official email, phone and WhatsApp contact, all clickable. The footer adds Instagram. */
export function ContactLine({ className = "", light = false, lead = "Questions?", instagram = false }: { className?: string; light?: boolean; lead?: string; instagram?: boolean }) {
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
      {instagram && (
        <a className={`${a} gap-2`} href={siteConfig.social.instagram.url} target="_blank" rel="noopener noreferrer">
          <Instagram size={20} className="shrink-0 text-sun" />
          <span>
            <span className="sr-only">Instagram: </span>
            {siteConfig.social.instagram.handle}
            <span className="sr-only"> (opens in a new tab)</span>
          </span>
        </a>
      )}
    </div>
  );
}
