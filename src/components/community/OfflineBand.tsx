import Link from "next/link";
import { Tag } from "@/components/ui/Kit";
import { ArrowRight } from "@/components/ui/glyphs";
import { communityPhotos } from "@/content/community";
import { Photo } from "./Photo";

/** "Not just a website": real workshop photos do the talking; just a line of text and two ways in. */
export function OfflineBand({ index }: { index: string }) {
  return (
    <section aria-labelledby="offline" className="relative overflow-hidden bg-brand-night py-14 text-white sm:py-20">
      <div className="container-page grid items-center gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
        <div className="relative pb-20 sm:pb-24">
          <figure className="relative -rotate-1 rounded-[3px] bg-white p-2 pb-9 shadow-[0_24px_50px_-24px_rgba(0,0,0,0.8)] sm:p-3 sm:pb-12">
            <div className="overflow-hidden" style={{ aspectRatio: "4 / 3" }}>
              <Photo photo={communityPhotos.group} sizes="(min-width: 1024px) 620px, 92vw" />
            </div>
            <figcaption className="absolute bottom-2 left-3 font-display text-base font-semibold text-brand-night sm:bottom-3 sm:left-4 sm:text-xl">
              Scissors, tape and a lot of ideas.
            </figcaption>
            <span aria-hidden className="absolute -top-3 left-8 h-6 w-24 rotate-[-5deg] bg-sun/85" />
          </figure>
          <figure aria-hidden className="absolute right-[-3%] bottom-0 w-[40%] rotate-[4deg] rounded-[3px] bg-white p-1.5 shadow-[0_20px_40px_-18px_rgba(0,0,0,0.8)] sm:p-2">
            <div className="overflow-hidden" style={{ aspectRatio: "1125 / 520" }}>
              <Photo photo={communityPhotos.desk} sizes="(min-width: 1024px) 290px, 44vw" />
            </div>
          </figure>
        </div>

        <div>
          <Tag light index={index}>
            Offline too
          </Tag>
          <h2 id="offline" className="h-display mt-4 text-[2.4rem] leading-[1] sm:text-[3.3rem]">
            Not just a website. <span className="hl text-brand-night">Real tables.</span>
          </h2>
          <p className="mt-5 max-w-md text-lg leading-snug font-bold text-white/80">Students meet, make, mess up and try again, together.</p>
          <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
            <Link href="/activities/#workshops" className="btn-primary px-6 py-3 text-base">
              Silly Idea workshops
              <ArrowRight size={18} />
            </Link>
            <Link href="/#startup-irl" className="btn-light px-6 py-3 text-base">
              Startup IRL
              <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
