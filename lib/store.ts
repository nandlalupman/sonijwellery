"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Line, Gift, commerce } from "./catalogue";
type Panel =
  "menu" | "collections" | "world" | "search" | "bag" | number | null;
type State = {
  panel: Panel;
  show: (panel: Panel) => void;
  saved: number[];
  toggle: (id: number) => void;
  lines: Line[];
  change: (
    id: number,
    variant: string,
    delta: number,
    open?: boolean,
    gift?: Gift,
  ) => void;
  recent: number[];
  viewed: (id: number) => void;
  folders: Record<number, string>;
  file: (id: number, name: string) => void;
  comparing: number[];
  compare: (id: number) => void;
};
function validGift(g?: Gift) {
  return (
    !g ||
    (["charge", "wrap", "receipt"].every((k) => Object.hasOwn(g, k)) &&
      typeof g.wrap === "boolean" &&
      typeof g.receipt === "boolean" &&
      Number.isFinite(g.charge) &&
      g.charge >= 0 &&
      [g.group, g.box, g.ribbon, g.message].every(
        (value) => typeof value === "string",
      ))
  );
}
export const useShop = create<State>()(
  persist(
    (set) => ({
      panel: null,
      show: (panel) => set({ panel }),
      saved: [],
      lines: [],
      recent: [],
      viewed: (id) =>
        set((s) => ({
          recent: [id, ...s.recent.filter((n) => n !== id)].slice(0, 8),
        })),
      folders: {},
      file: (id, name) =>
        set((s) => ({
          folders: { ...s.folders, [id]: name.trim().slice(0, 32) },
        })),
      comparing: [],
      compare: (id) =>
        set((s) => ({
          comparing: s.comparing.includes(id)
            ? s.comparing.filter((n) => n !== id)
            : [id, ...s.comparing].slice(0, 3),
        })),
      toggle: (id) =>
        set((s) => ({
          saved: s.saved.includes(id)
            ? s.saved.filter((n) => n !== id)
            : [...s.saved, id],
        })),
      change: (id, variant, delta, open, gift) =>
        set((s) => {
          const lines = s.lines.slice();
          const i = lines.findIndex(
            (l) =>
              l.id === id &&
              l.variant === variant &&
              l.gift?.group === gift?.group,
          );
          const qty = Math.min(99, (lines[i]?.qty || 0) + delta);
          if (qty > 0)
            lines[i < 0 ? lines.length : i] = { id, variant, qty, gift };
          else if (i >= 0) lines.splice(i, 1);
          return { lines, panel: open ? "bag" : s.panel };
        }),
    }),
    {
      name: "belzarelle-v1",
      skipHydration: true,
      partialize: ({ lines, saved, recent, folders, comparing }) => ({
        lines,
        saved,
        recent,
        folders,
        comparing,
      }),
      merge: (value, state) => {
        const data = value as Partial<State> | undefined;
        const validIds = (ids: unknown) =>
          Array.isArray(ids) ? ids.filter((id) => commerce.lookup(id)) : [];
        return {
          ...state,
          saved: validIds(data?.saved),
          recent: validIds(data?.recent).slice(0, 8),
          comparing: validIds(data?.comparing).slice(0, 3),
          folders: Object.fromEntries(
            Object.entries(data?.folders ?? {}).filter(
              ([id, name]) => commerce.lookup(+id) && typeof name === "string",
            ),
          ),
          lines: Array.isArray(data?.lines)
            ? data.lines.filter(
                (l) =>
                  commerce.lookup(l?.id)?.variants.includes(l.variant) &&
                  validGift(l.gift) &&
                  Number.isInteger(l.qty) &&
                  l.qty > 0 &&
                  l.qty <= 99,
              )
            : [],
        };
      },
    },
  ),
);
