"use client";

import { PitchDetector } from "pitchy";

export interface AudioAnalysisData {
  pitch: number;
  clarity: number;
  volume: number;
  noteName: string;
  octave: number;
  centsOff: number;
}

const NOTE_NAMES = ["C", "C#", "D", "D#", "E", "F", "F#", "G", "G#", "A", "A#", "B"];

export function frequencyToNote(frequency: number): { name: string; octave: number; cents: number } {
  const noteNum = 12 * (Math.log2(frequency / 440));
  const roundedNote = Math.round(noteNum);
  const cents = Math.round((noteNum - roundedNote) * 100);
  const noteIndex = ((roundedNote % 12) + 12 + 9) % 12; // A = index 9, so offset by 9
  const octave = Math.floor((roundedNote + 9) / 12) + 4;

  return {
    name: NOTE_NAMES[noteIndex],
    octave,
    cents,
  };
}

export class AudioEngine {
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private source: MediaStreamAudioSourceNode | null = null;
  private stream: MediaStream | null = null;
  private detector: PitchDetector<Float32Array> | null = null;
  private animationFrame: number | null = null;
  private dataBuffer: Float32Array<ArrayBuffer> | null = null;

  private onData: ((data: AudioAnalysisData) => void) | null = null;
  private _isListening = false;

  get isListening() {
    return this._isListening;
  }

  async start(onData: (data: AudioAnalysisData) => void): Promise<void> {
    this.onData = onData;

    try {
      this.stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });

      this.audioContext = new AudioContext();
      this.analyser = this.audioContext.createAnalyser();
      this.analyser.fftSize = 4096;
      this.source = this.audioContext.createMediaStreamSource(this.stream);
      this.source.connect(this.analyser);

      this.dataBuffer = new Float32Array(this.analyser.fftSize) as Float32Array<ArrayBuffer>;
      this.detector = PitchDetector.forFloat32Array(this.analyser.fftSize);

      this._isListening = true;
      this.processAudio();
    } catch (error) {
      this.stop();
      throw error;
    }
  }

  private processAudio() {
    if (!this._isListening || !this.analyser || !this.dataBuffer || !this.detector) {
      return;
    }

    this.analyser.getFloatTimeDomainData(this.dataBuffer);

    // Calculate volume (RMS)
    let sum = 0;
    for (let i = 0; i < this.dataBuffer.length; i++) {
      sum += this.dataBuffer[i] * this.dataBuffer[i];
    }
    const rms = Math.sqrt(sum / this.dataBuffer.length);
    const volume = Math.min(1, rms * 10); // Normalize to 0-1

    // Detect pitch
    const [pitch, clarity] = this.detector.findPitch(
      this.dataBuffer,
      this.audioContext!.sampleRate
    );

    if (clarity > 0.8 && pitch > 60 && pitch < 1400) {
      const noteInfo = frequencyToNote(pitch);

      this.onData?.({
        pitch,
        clarity,
        volume,
        noteName: noteInfo.name,
        octave: noteInfo.octave,
        centsOff: noteInfo.cents,
      });
    } else {
      this.onData?.({
        pitch: 0,
        clarity,
        volume,
        noteName: "-",
        octave: 0,
        centsOff: 0,
      });
    }

    this.animationFrame = requestAnimationFrame(() => this.processAudio());
  }

  stop() {
    this._isListening = false;

    if (this.animationFrame) {
      cancelAnimationFrame(this.animationFrame);
      this.animationFrame = null;
    }

    if (this.source) {
      this.source.disconnect();
      this.source = null;
    }

    if (this.stream) {
      this.stream.getTracks().forEach((track) => track.stop());
      this.stream = null;
    }

    if (this.audioContext) {
      this.audioContext.close();
      this.audioContext = null;
    }

    this.analyser = null;
    this.detector = null;
    this.dataBuffer = null;
    this.onData = null;
  }
}
