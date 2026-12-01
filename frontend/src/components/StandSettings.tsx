"use client";

import { useEffect, useState } from "react";

import { useDirectory } from "@/components/conversations/ConversationDirectory";
import { OutfitPicker } from "@/components/conversations/OutfitPicker";
import { useStandOutfits } from "@/components/conversations/useStandOutfits";
import type { Character } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";

export const STAND_ENABLED_KEY = "eidolon.chatStand.enabled";
export const STAND_LAYOUT_KEY = "eidolon.chatStand.layout";
export const STAND_MODE_KEY = "eidolon.chatStand.mode";

export function chatStandEnabled(): boolean {
  return typeof window === "undefined" ? true : window.localStorage.getItem(STAND_ENABLED_KEY) !== "0";
}

export function StandSettings() {
  const { characters } = useDirectory();
  const [enabled, setEnabled] = useState(true);
  const [characterId, setCharacterId] = useState("");
  const [pickerOpen, setPickerOpen] = useState(false);
  const [mode, setMode] = useState<"circle" | "full">("full");
  useEffect(() => {
    setEnabled(chatStandEnabled());
    setCharacterId(characters?.find((character) => character.stand)?.id ?? "");
    setMode(localStorage.getItem(STAND_MODE_KEY) === "circle" ? "circle" : "full");
  }, [characters]);
  const character = characters?.find((item) => item.id === characterId) ?? null;
  const outfits = useStandOutfits(character ?? EMPTY_CHARACTER);
  return (
    <div className="space-y-5 px-4 py-5">
      <div>
        <h2 className="text-header">聊天立绘</h2>
        <p className="mt-1 text-body text-muted-foreground">控制聊天页面是否显示角色立绘，并为每位角色选择服装。</p>
      </div>
      <label className="flex items-center justify-between gap-4 rounded-xl border p-4">
        <span className="text-body">显示聊天立绘</span>
        <Switch checked={enabled} onCheckedChange={(value) => {
          const next = Boolean(value);
          setEnabled(next);
          localStorage.setItem(STAND_ENABLED_KEY, next ? "1" : "0");
          window.dispatchEvent(new CustomEvent("eidolon-chat-stand", { detail: next }));
        }} />
      </label>
      <div className="space-y-2 rounded-xl border p-4">
        <span className="text-body">立绘显示方式</span>
        <div className="flex gap-2">
          {([["full", "全身显示"], ["circle", "圆形头像"]] as const).map(([value, label]) => <Button key={value} type="button" variant={mode === value ? "default" : "outline"} onClick={() => {
            setMode(value);
            localStorage.setItem(STAND_MODE_KEY, value);
            window.dispatchEvent(new CustomEvent("eidolon-chat-stand-layout", { detail: { mode: value } }));
          }}>{label}</Button>)}
        </div>
      </div>
      <div className="space-y-2 rounded-xl border p-4">
        <label className="text-body" htmlFor="stand-character">选择角色立绘服装</label>
        <select id="stand-character" className="w-full rounded-lg border bg-background px-3 py-2" value={characterId} onChange={(event) => {
          const nextId = event.target.value;
          setCharacterId(nextId);
        }}>
          {(characters ?? []).filter((item) => item.stand).map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <Button variant="outline" disabled={!outfits} onClick={() => setPickerOpen(true)}>打开服装选择器</Button>
      </div>
      {character && outfits && <OutfitPicker isOpen={pickerOpen} onOpenChange={setPickerOpen} isWide={true} isReducedMotion={false} color={character.color} outfits={outfits} />}
    </div>
  );
}

const EMPTY_CHARACTER = { id: "", name: "", color: "", stand: null } as unknown as Character;
