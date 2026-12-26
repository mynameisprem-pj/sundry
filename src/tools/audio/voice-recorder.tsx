"use client";

import { Recorder } from "@/components/factories/recorder";

export default function VoiceRecorder() {
  return <Recorder kind="audio" name="voice" startLabel="Start recording" open={() => navigator.mediaDevices.getUserMedia({ audio: true })} />;
}
