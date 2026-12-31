"use client";

import { useEffect, useId, useRef } from "react";

const GAP = 8;

/** A small ? that explains more on hover, keyboard focus or tap. */
export function Hint({ about, children }: { about: string; children: string }) {
  const id = useId();
  const button = useRef<HTMLButtonElement>(null);
  const box = useRef<HTMLDivElement>(null);

  function show() {
    const el = box.current;
    if (!el || !button.current || el.matches(":popover-open")) return;
    // The popover sits above everything, so a scrolling panel can't cut it off.
    el.showPopover();
    const at = button.current.getBoundingClientRect();
    const left = at.left + at.width / 2 - el.offsetWidth / 2;
    const below = at.bottom + GAP;
    const fits = below + el.offsetHeight < window.innerHeight - GAP;
    el.style.left = `${Math.max(12, Math.min(left, document.documentElement.clientWidth - el.offsetWidth - 12))}px`;
    el.style.top = `${fits ? below : at.top - GAP - el.offsetHeight}px`;
  }

  function hide() {
    if (box.current?.matches(":popover-open")) box.current.hidePopover();
  }

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => event.key === "Escape" && hide();
    window.addEventListener("keydown", onKey);
    window.addEventListener("scroll", hide, { capture: true, passive: true });
    return () => {
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("scroll", hide, { capture: true });
    };
  }, []);

  return (
    <span
      className="inline-flex"
      onPointerEnter={(event) => event.pointerType === "mouse" && show()}
      onPointerLeave={(event) => event.pointerType === "mouse" && hide()}
    >
      <button
        ref={button}
        type="button"
        aria-label={`More about ${about}`}
        aria-describedby={id}
        onFocus={show}
        onBlur={hide}
        onClick={(event) => {
          event.stopPropagation();
          show();
        }}
        className="relative grid size-[18px] place-items-center rounded-full bg-well text-[11px] leading-none font-medium text-muted transition-colors duration-150 before:absolute before:-inset-2 hover:bg-ink hover:text-surface focus-visible:bg-ink focus-visible:text-surface"
      >
        ?
      </button>
      <div
        ref={box}
        id={id}
        role="tooltip"
        popover="manual"
        className="hint-box fixed inset-auto m-0 w-max max-w-[min(260px,calc(100vw-24px))] rounded-control bg-ink px-3 py-2 text-left text-[13px] leading-normal font-normal tracking-normal text-surface"
      >
        {children}
      </div>
    </span>
  );
}
