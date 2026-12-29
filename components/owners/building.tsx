"use client";

import { useState } from "react";
import { Status } from "./screens";

type Note = { title: string; body: string; tone: "open" | "busy" | "done"; status: string };

const quiet: Note = { title: "All quiet", body: "Nothing to report from this flat.", tone: "done", status: "Fine" };
const notes: Record<string, Note> = {
  "3A": { title: "Bathroom light", body: "Reported by the tenant, fixed by the caretaker.", tone: "done", status: "Done" },
  "2B": { title: "Kitchen tap leaking", body: "The tenant reported it. The caretaker is on it.", tone: "busy", status: "In progress" },
  "1C": { title: "Balcony door sticks", body: "Reported this morning. On the caretaker's list.", tone: "open", status: "New" },
};
const floors = [4, 3, 2, 1];
const flats = ["A", "B", "C"];

/** One building, drawn. Tap a window and see what the owner would see. */
export function BuildingView() {
  const [flat, setFlat] = useState("2B");
  const note = notes[flat] ?? quiet;

  return (
    <div className="overflow-hidden rounded-[32px] bg-pine-900 shadow-lift">
      <div className="relative px-6 pt-10 sm:px-12 sm:pt-12">
        <div className="mx-auto max-w-[400px]">
          <div className="mx-auto h-5 w-16 rounded-t-[6px] bg-stone-300" />
          <div className="h-3 rounded-t-[6px] bg-stone-50" />
          <div className="bg-stone-200 px-4 pb-0 pt-5 sm:px-7">
            <div className="grid grid-cols-3 gap-x-4 gap-y-4 sm:gap-x-6">
              {floors.flatMap((n) =>
                flats.map((f) => {
                  const id = `${n}${f}`;
                  const live = notes[id] && notes[id].tone !== "done";
                  const on = id === flat;
                  return (
                    <button
                      key={id}
                      type="button"
                      data-flat={id}
                      aria-pressed={on}
                      aria-label={`Flat ${id}: ${(notes[id] ?? quiet).title}`}
                      onClick={() => setFlat(id)}
                      className={`relative block h-[58px] cursor-pointer rounded-t-[8px] border-b-4 border-stone-50 outline-none transition-shadow duration-200 focus-visible:ring-[3px] focus-visible:ring-pine-500 ${
                        on ? "ring-[3px] ring-pine-700" : ""
                      } ${(n + f.charCodeAt(0)) % 4 === 1 && !notes[id] ? "bg-pine-700" : "bg-clay-300"}`}
                    >
                      <span aria-hidden className="absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2 bg-stone-50/80" />
                      <span aria-hidden className="absolute inset-x-0 top-[40%] h-[3px] bg-stone-50/80" />
                      {live && (
                        <span aria-hidden className="absolute -right-2 -top-2 h-5 w-5 rounded-full border-[3px] border-stone-200 bg-[var(--color-danger)]" />
                      )}
                    </button>
                  );
                }),
              )}
            </div>
            <div aria-hidden className="mt-5 flex items-end justify-center">
              <div className="flex h-[70px] w-[84px] gap-[3px] rounded-t-[42px] border-[5px] border-b-0 border-stone-50 bg-pine-700">
                <span className="m-auto h-1.5 w-1.5 translate-x-5 rounded-full bg-clay-300" />
              </div>
            </div>
          </div>
        </div>
        <div aria-hidden className="-mx-6 h-3 bg-pine-600 sm:-mx-12" />
      </div>
      <div className="bg-surface px-6 py-6 sm:px-9" aria-live="polite">
        <div className="flex items-center justify-between gap-4">
          <span className="text-[13px] font-medium text-muted">Flat <span data-note="flat">{flat}</span></span>
          <span data-note="status"><Status tone={note.tone}>{note.status}</Status></span>
        </div>
        <p data-note="title" className="mt-1.5 font-display text-2xl text-ink">{note.title}</p>
        <p data-note="body" className="mt-1 min-h-[3rem] text-[15px] leading-relaxed text-muted sm:min-h-0">{note.body}</p>
      </div>
    </div>
  );
}
