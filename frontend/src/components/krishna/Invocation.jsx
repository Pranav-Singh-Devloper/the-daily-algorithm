import PeacockFeather from "@/components/krishna/PeacockFeather";
import { callKrishna } from "@/components/krishna/FeatherShower";

// Indian ledgers, letters and almanacs open with a one-line invocation above the
// title. This paper opens with one too. Tapping it is the easter egg.
export default function Invocation({ className = "" }) {
  return (
    <button
      type="button"
      onClick={callKrishna}
      data-testid="invocation"
      title="जय श्री कृष्ण"
      aria-label="Jai Shri Krishna: a devotional invocation. Play the flute."
      className={`group mx-auto flex items-center justify-center gap-1.5 cursor-pointer text-ink-soft hover:text-ink transition-colors ${className}`}
    >
      <PeacockFeather className="h-5 w-auto -rotate-[28deg] transition-transform duration-500 group-hover:-rotate-[40deg]" />
      <span className="font-deva text-[13px] tracking-wide leading-none pt-0.5">॥ जय श्री कृष्ण ॥</span>
    </button>
  );
}
