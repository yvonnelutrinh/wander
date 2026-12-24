import { Howler } from "howler";
import * as Tone from "tone";

const GESTURES = ["touchend", "click", "keydown"];

// iOS only starts audio when resume() is called during a tap, and otherwise
// follows the ringer switch. Keeps listening so audio recovers after interruptions.
export function unlockAudio() {
  if (navigator.audioSession) navigator.audioSession.type = "playback";

  const resume = () => {
    Howler.volume(); // creates Howler's audio context if there isn't one yet
    if (Howler.ctx && Howler.ctx.state !== "running") {
      Howler.ctx.resume().catch(() => {});
    }
    if (Tone.getContext().state !== "running") Tone.start().catch(() => {});
  };

  GESTURES.forEach((type) => document.addEventListener(type, resume, true));
}
