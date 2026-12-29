import { Analytics } from "@/components/analytics/Analytics";
import { PopupProvider } from "@/components/join/Popups";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { PAGE_ROOT_ID } from "@/components/ui/Modal";

/** Public pages share the header, footer and the two popups (Become a Member, Submit a Silly Idea). */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <PopupProvider>
      {/* Made inert while a popup is open, so keyboard and screen-reader focus stay in the popup. */}
      <div id={PAGE_ROOT_ID} className="flex flex-1 flex-col">
        <SiteHeader />
        <main id="main" className="flex-1">
          {children}
        </main>
        <SiteFooter />
      </div>
      <Analytics />
    </PopupProvider>
  );
}
