"use client";

import { useState } from "react";
import { Recorder } from "@/components/factories/recorder";
import { CheckField } from "@/components/kit";

export default function WebcamRecorder() {
  const [sound, setSound] = useState(true);
  return (
    <Recorder kind="video" name="webcam" startLabel="Start recording" open={() => navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 } }, audio: sound })}>
      <CheckField label="Record sound" value={sound} onChange={setSound} />
    </Recorder>
  );
}
