"use client";

import { useEffect } from "react";

export function SessionGuard() {
  useEffect(() => {
    const channel = typeof BroadcastChannel !== "undefined" ? new BroadcastChannel("axiom-session") : null;
    function refresh() {
      document.body.hidden = true;
      location.reload();
    }
    const hide = () => { document.body.hidden = true; };
    const restore = (event: PageTransitionEvent) => { if (event.persisted) refresh(); };
    if (channel) channel.onmessage = refresh;
    window.addEventListener("pagehide", hide);
    window.addEventListener("pageshow", restore);
    return () => {
      channel?.close();
      window.removeEventListener("pagehide", hide);
      window.removeEventListener("pageshow", restore);
    };
  }, []);
  return null;
}
