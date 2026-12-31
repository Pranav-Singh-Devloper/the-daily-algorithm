import { useEffect, useState } from "react";
import { VolumeX, Volume2, Music } from "lucide-react";
import { getAudio, isOn, setOn, startAmbient, stopAmbient } from "@/utils/ambient";

export default function AmbientAudio({ plain = false }) {
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    const a = getAudio();
    const tryStart = (e) => {
      // let the toggle button handle its own clicks (otherwise it starts then instantly mutes)
      if (e?.target?.closest?.('[data-testid="ambient-sound-toggle"]')) return;
      if (isOn() && a.paused) {
        startAmbient().then((ok) => setPlaying(ok));
      }
    };
    tryStart();
    window.addEventListener("pointerdown", tryStart);
    window.addEventListener("keydown", tryStart);
    window.addEventListener("wheel", tryStart, { passive: true });
    window.addEventListener("touchstart", tryStart, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", tryStart);
      window.removeEventListener("keydown", tryStart);
      window.removeEventListener("wheel", tryStart);
      window.removeEventListener("touchstart", tryStart);
    };
  }, []);

  const toggle = async () => {
    const a = getAudio();
    if (a.paused || a.volume === 0) {
      setOn(true);
      setPlaying(await startAmbient());
    } else {
      setOn(false);
      stopAmbient();
      setPlaying(false);
    }
  };

  if (plain) {
    const label = playing ? "Music on" : "Music off";
    return (
      <button type="button" onClick={toggle} data-testid="ambient-sound-toggle" title={label} aria-label="Music" aria-pressed={playing} className="h-10 min-w-10 px-2.5 inline-flex items-center justify-center gap-2 bg-paper border border-ink font-sans-np font-medium text-[13px] hover:bg-ink hover:text-paper transition-colors">
        {playing ? <Volume2 size={16} /> : <VolumeX size={16} />}
        <span className="xl:hidden">{label}</span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      data-testid="ambient-sound-toggle"
      aria-label="Toggle ambient jazz"
      title="Ambient jazz — subtle, loops forever"
      className="flex items-center gap-1.5 font-mono-np text-[9px] uppercase tracking-widest border border-ink px-2 py-0.5 hover:bg-ink hover:text-paper transition-colors duration-200 cursor-pointer"
    >
      {playing ? (
        <span className="eq-bars" aria-hidden="true">
          <i />
          <i />
          <i />
        </span>
      ) : (
        <VolumeX size={11} />
      )}
      <span className="flex items-center gap-1">
        <Music size={11} />
        <span className="hidden sm:inline">Jazz</span>
      </span>
    </button>
  );
}
