/** A short three-note chime. Browsers allow it once the person has clicked something. */
export function chime() {
  try {
    const context = new AudioContext();
    [880, 1108, 1318].forEach((frequency, i) => {
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      const at = context.currentTime + i * 0.22;
      oscillator.frequency.value = frequency;
      gain.gain.setValueAtTime(0.0001, at);
      gain.gain.exponentialRampToValueAtTime(0.35, at + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.6);
      oscillator.connect(gain).connect(context.destination);
      oscillator.start(at);
      oscillator.stop(at + 0.65);
    });
    setTimeout(() => void context.close(), 1500);
  } catch {
    // No sound on this device.
  }
}
