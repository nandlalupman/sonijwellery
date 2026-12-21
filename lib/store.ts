"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";
import { Line, commerce } from "./catalogue";
type Panel =
  "menu" | "collections" | "world" | "search" | "bag" | number | null;
type State = {
  panel: Panel;
  show: (panel: Panel) => void;
  saved: number[];
  toggle: (id: number) => void;
  lines: Line[];
  change: (id: number, variant: string, delta: number, open?: boolean) => void;
};
export const useShop = create<State>()(
  persist(
    (set) => ({
      panel: null,
      show: (panel) => set({ panel }),
      saved: [],
      lines: [],
      toggle: (id) =>
        set((s) => ({
          saved: s.saved.includes(id)
            ? s.saved.filter((n) => n !== id)
            : [...s.saved, id],
        })),
      change: (id, variant, delta, open) =>
        set((s) => {
          const lines = s.lines.slice();
          const i = lines.findIndex(
            (l) => l.id === id && l.variant === variant,
          );
          const qty = Math.min(99, (lines[i]?.qty || 0) + delta);
          if (qty > 0) lines[i < 0 ? lines.length : i] = { id, variant, qty };
          else if (i >= 0) lines.splice(i, 1);
          return { lines, panel: open ? "bag" : s.panel };
        }),
    }),
    {
      name: "belzarelle-v1",
      skipHydration: true,
      partialize: ({ lines, saved }) => ({ lines, saved }),
      merge: (value, state) => {
        const data = value as Partial<State> | undefined;
        return {
          ...state,
          saved: data?.saved?.filter((id) => commerce.lookup(id)) || [],
          lines:
            data?.lines?.filter(
              (l) =>
                commerce.lookup(l.id)?.variants.includes(l.variant) &&
                Number.isInteger(l.qty) &&
                l.qty > 0 &&
                l.qty <= 99,
            ) || [],
        };
      },
    },
  ),
);
