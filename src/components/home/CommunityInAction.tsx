import Link from "next/link";
import { Photo } from "@/components/community/Photo";
import { SectionHeading } from "@/components/ui/Section";
import { ArrowRight, Bulb, Calendar } from "@/components/ui/glyphs";
import { InstagramIcon } from "@/components/ui/icons";
import { siteConfig } from "@/config/site";
import { communityPhotos, showCommunityPhotos } from "@/content/community";

const MOMENTS = [
  {
    title: "Silly Idea workshops",
    text: "Kraft paper, cardboard, tape and a room full of “what if…” moments.",
    href: "/activities/#workshops",
    link: "See workshops",
    icon: <Bulb size={20} />,
  },
  {
    title: "Build Room meetups",
    text: "Make something, break it, fix it, and show the others how it works.",
    href: "/#build-room",
    link: "About Build Room",
    icon: <span className="text-[15px] font-black">BR</span>,
  },
  {
    title: "Startup IRL sessions",
    text: "Young founders swap feedback and keep each other building.",
    href: "/#startup-irl",
    link: "About Startup IRL",
    icon: <Calendar size={20} />,
  },
];

const PHOTOS = [
  { photo: communityPhotos.group, caption: "Scissors, tape and a lot of ideas.", ratio: "4 / 3", span: "md:col-span-2 md:row-span-2" },
  { photo: communityPhotos.build, caption: "Testing a tower, one block at a time.", ratio: "825 / 500", span: "" },
  { photo: communityPhotos.table, caption: "One long table, many ideas.", ratio: "4 / 3", span: "" },
];

/**
 * Community in Action: what happens offline. Real workshop photos appear only when guardian permission
 * for public use is confirmed (showCommunityPhotos); until then the section shows illustrated tiles and
 * the Instagram link, never a child's photo.
 */
export function CommunityInAction({ index }: { index: string }) {
  return (
    <section aria-labelledby="in-action" className="bg-paper py-14 sm:py-[76px]">
      <div className="container-page">
        <SectionHeading
          id="in-action"
          index={index}
          eyebrow="Community in action"
          title={
            <>
              Not just a website. <span className="hl text-brand-night">Real tables.</span>
            </>
          }
          intro="Students meet, make, mess up and try again, together."
          link={{ href: "/activities/#workshops", label: "See workshops & events" }}
        />

        {showCommunityPhotos ? (
          <div className="grid gap-5 md:grid-cols-3">
            {PHOTOS.map((p) => (
              <figure key={p.photo.name} className={`card-v1 relative min-w-0 overflow-hidden ${p.span}`}>
                <div className="h-full" style={{ aspectRatio: p.ratio }}>
                  <Photo photo={p.photo} sizes="(min-width: 768px) 40vw, 92vw" />
                </div>
                <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-brand-night/85 to-transparent px-4 pt-10 pb-3 text-[13px] font-bold text-white">
                  {p.caption}
                </figcaption>
              </figure>
            ))}
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-3">
            {MOMENTS.map((m) => (
              <article key={m.title} className="card-v1 group relative flex min-w-0 flex-col p-[22px] sm:p-[26px]">
                <span className="grid size-[46px] place-items-center rounded-[11px] border-2 border-brand-night bg-sun text-brand-night">{m.icon}</span>
                <h3 className="h-display mt-5 text-[1.6rem] leading-[1.05] text-brand">{m.title}</h3>
                <p className="mt-2 mb-5 text-[14px] leading-[1.55] text-brand-muted">{m.text}</p>
                <Link href={m.href} className="mt-auto inline-flex items-center gap-2 text-[14px] font-black text-brand after:absolute after:inset-0">
                  {m.link}
                  <ArrowRight size={16} className="transition-transform group-hover:translate-x-1" />
                </Link>
              </article>
            ))}
          </div>
        )}

        <a
          href={siteConfig.social.instagram.url}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-6 inline-flex items-center gap-3 rounded-[12px] border-[1.5px] border-brand bg-white px-3.5 py-2.5 text-[14px] font-black text-brand shadow-[3px_4px_0_rgba(63,64,140,0.12)] transition-transform hover:translate-x-[2px] hover:translate-y-[2px]"
        >
          <span className="grid size-8 place-items-center rounded-[8px] bg-sun text-brand-night">
            <InstagramIcon size={18} />
          </span>
          More on Instagram
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>
    </section>
  );
}
