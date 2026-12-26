"use client";

import { useState } from "react";
import { Recorder } from "@/components/factories/recorder";
import { CheckField } from "@/components/kit";

export default function ScreenRecorder() {
  const [voice, setVoice] = useState(false);

  async function open() {
    if (!navigator.mediaDevices?.getDisplayMedia) throw new Error("This browser cannot record the screen. Phones do not allow it, so use a computer.");
    const screen = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: 30 }, audio: true });
    if (!voice) return screen;
    const mic = await navigator.mediaDevices.getUserMedia({ audio: true });
    const context = new AudioContext();
    const mix = context.createMediaStreamDestination();
    for (const source of [screen, mic]) if (source.getAudioTracks().length) context.createMediaStreamSource(source).connect(mix);
    screen.getVideoTracks()[0].addEventListener("ended", () => {
      mic.getTracks().forEach((track) => track.stop());
      void context.close();
    });
    const [soundTrack] = mix.stream.getAudioTracks();
    const stopSound = soundTrack.stop.bind(soundTrack);
    soundTrack.stop = () => {
      stopSound();
      mic.getTracks().forEach((track) => track.stop());
      if (context.state !== "closed") void context.close();
    };
    return new MediaStream([...screen.getVideoTracks(), soundTrack]);
  }
  return (
    <Recorder kind="video" name="screen-recording" startLabel="Choose a screen and record" open={open}>
      <CheckField label="Record my voice too" value={voice} onChange={setVoice} hint="To include sound from a tab, tick “share audio” in the browser's window." />
    </Recorder>
  );
}
