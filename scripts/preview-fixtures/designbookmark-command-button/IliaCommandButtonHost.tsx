"use client";

import { type ComponentProps, type KeyboardEvent, useEffect, useRef } from "react";
import CommandButton from "./CommandButton";

// Ilia integration example for DesignBookmark Command Button.
export default function IliaCommandButtonHost(props: ComponentProps<typeof CommandButton>) {
  const pending = useRef<MutationObserver | null>(null);
  useEffect(() => () => pending.current?.disconnect(), []);

  function handleEscape(event: KeyboardEvent<HTMLDivElement>) {
    if (event.key !== "Escape" || !(event.target instanceof HTMLInputElement)) return;
    const host = event.currentTarget;
    const doc = host.ownerDocument;
    pending.current?.disconnect();
    const observer = new MutationObserver(() => {
      const trigger = host.querySelector<HTMLButtonElement>("button[aria-keyshortcuts]");
      if (!trigger || host.querySelector("input")) return;
      observer.disconnect();
      if (doc.activeElement === doc.body) trigger.focus({ preventScroll: true });
    });
    pending.current = observer;
    // Motion keeps the exiting field mounted while the launcher comes back.
    observer.observe(host, { childList: true, subtree: true });
  }

  return <div onKeyDownCapture={handleEscape}><CommandButton {...props} /></div>;
}
