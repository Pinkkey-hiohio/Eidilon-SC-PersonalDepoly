"use client";

import { useEffect, useState } from "react";

import { Switch } from "@/components/ui/switch";

const KEY = "eidolon.chatVoice.enabled";

export function chatVoiceEnabled(): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(KEY) === "1";
}

export function ChatVoiceSettings() {
  const [enabled, setEnabled] = useState(false);
  useEffect(() => setEnabled(chatVoiceEnabled()), []);
  return (
    <div className="space-y-4 px-4 py-5">
      <div>
        <h2 className="text-header">聊天语音</h2>
        <p className="mt-1 text-body text-muted-foreground">
          开启后，可以用浏览器麦克风把语音转成文字发送；角色回复可自动朗读。不会开启实时通话。
        </p>
      </div>
      <label className="flex items-center justify-between gap-4 rounded-xl border p-4">
        <span className="text-body">启用聊天语音</span>
        <Switch
          checked={enabled}
          onCheckedChange={(value) => {
            const next = Boolean(value);
            setEnabled(next);
            window.localStorage.setItem(KEY, next ? "1" : "0");
            window.dispatchEvent(new CustomEvent("eidolon-chat-voice", { detail: next }));
          }}
        />
      </label>
    </div>
  );
}
