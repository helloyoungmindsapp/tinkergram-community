import { FormNoteList, RegisterButton } from "@/components/membership/RegisterButton";
import { ArrowRight } from "@/components/ui/glyphs";
import { YOUNG_MAKER_FORM_URL } from "@/content/programmes";

/**
 * "Your turn to be a Young Mentor": members apply to host a session. Uses the same member check as the
 * challenges (confirm membership, or register first), then opens the application form on Google Forms.
 */
export function BecomeYoungMaker({ home = false }: { /** On the home page: wording for visitors who don't know the sessions yet. */ home?: boolean }) {
  return (
    <div id="become-a-young-maker" className="mt-7 grid scroll-mt-24 items-center gap-5 border-[3px] border-ink bg-brand p-5 text-white shadow-[6px_6px_0_var(--color-ink)] sm:mt-10 sm:p-7 lg:grid-cols-[1fr_auto] lg:gap-10">
      <div>
        <h3 className={`h-display text-[1.65rem] leading-tight ${home ? "sm:text-[1.8rem]" : "sm:text-[2.2rem]"}`}>Your turn to be a Young Mentor.</h3>
        <p className="mt-2 max-w-2xl text-[16px] leading-relaxed font-semibold sm:text-[17px]">
          {home
            ? "Know how to code, design or build something? Host your own TinkerGram session and teach it to other students."
            : "Have a skill, project or something interesting to share? Host your own session and help other students learn."}
        </p>
      </div>
      <div data-track="young_maker_apply_click" data-cta="Become a Young Mentor" data-session="young-makers" className="contents">
      <RegisterButton
        url={YOUNG_MAKER_FORM_URL}
        programme="the Young Mentor application"
        title="Become a Young Mentor"
        notes={
          <FormNoteList
            items={[
              "The application form is on Google Forms.",
              <>
                For the contact number, give the <b>same parent or guardian mobile number</b> you registered with, so we can match the application to your membership.
              </>,
            ]}
          />
        }
        className="btn-primary w-full justify-center px-2.5 py-3.5 text-[15px] uppercase max-[359px]:text-[13px] sm:w-auto sm:justify-self-start sm:px-7 sm:text-[18px]"
      >
        Become a Young Mentor
        <ArrowRight size={19} />
      </RegisterButton>
      </div>
    </div>
  );
}
