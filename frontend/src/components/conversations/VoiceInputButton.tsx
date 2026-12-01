"use client";

import { useEffect, useRef, useState } from "react";

import { chatVoiceEnabled } from "@/components/ChatVoiceSettings";
import { Button } from "@/components/ui/button";
import { MicIcon, MicOffIcon } from "@/theme/icons";

type Recognition = {
  lang: string;
  interimResults: boolean;
  continuous: boolean;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function VoiceInputButton({ onText, disabled }: { onText: (text: string) => void; disabled?: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const [recording, setRecording] = useState(false);
  const recognition = useRef<Recognition | null>(null);

  useEffect(() => {
    const update = () => setEnabled(chatVoiceEnabled());
    update();
    window.addEventListener("eidolon-chat-voice", update);
    return () => window.removeEventListener("eidolon-chat-voice", update);
  }, []);

  if (!enabled) return null;

  const toggle = () => {
    if (recording) {
      recognition.current?.stop();
      setRecording(false);
      return;
    }
    const SpeechRecognition = (window as unknown as { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition }).SpeechRecognition
      ?? (window as unknown as { webkitSpeechRecognition?: new () => Recognition }).webkitSpeechRecognition;
    if (!SpeechRecognition) return;
    const instance = new SpeechRecognition();
    instance.lang = "zh-CN";
    instance.interimResults = false;
    instance.continuous = false;
    instance.onresult = (event) => {
      const text = Array.from(event.results).map((result) => result[0]?.transcript ?? "").join("").trim();
      if (text) onText(text);
    };
    instance.onend = () => setRecording(false);
    instance.onerror = () => setRecording(false);
    recognition.current = instance;
    instance.start();
    setRecording(true);
  };

  return (
    <Button type="button" variant="ghost" size="icon-lg" aria-label={recording ? "停止录音" : "语音输入"} disabled={disabled} onClick={toggle}>
      {recording ? <MicOffIcon className="size-5" /> : <MicIcon className="size-5" />}
    </Button>
  );
}
