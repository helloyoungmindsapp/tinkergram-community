import { FreeToJoin } from "@/components/ui/FreeToJoin";
import { HeroIdeaWorld } from "./HeroIdeaWorld";

/**
 * The hero illustration with the TinkerGram mascot walking through it, carrying its FREE TO JOIN sign.
 * The mascot walks the dashed path at the bottom: it stops to test the cardboard prototype (a couple of
 * hops), walks past the student, stops to look at the rolling table, then walks home. Positions are in
 * container units (cqw), so it scales with the drawing and always stays inside it, never over the text.
 * Motion: .world-mascot in globals.css (the sign sway and wave come from FreeToJoin). Still for reduced motion.
 */
export function HeroWorld() {
  return (
    <div className="@container relative w-full" style={{ aspectRatio: "640 / 560" }}>
      <HeroIdeaWorld className="absolute inset-0 h-full w-full" />
      <div className="world-mascot absolute top-0 left-0" style={{ width: "19cqw" }}>
        <div className="world-mascot-step">
          <FreeToJoin className="h-auto w-full" />
        </div>
      </div>
    </div>
  );
}
