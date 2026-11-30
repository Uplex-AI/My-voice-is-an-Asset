"use client";

import { useEffect, useId, useState } from "react";
import { X } from "lucide-react";
import { PHONE_DISPLAY, WHATSAPP_NUMBER } from "@/lib/constants";

function WhatsAppGlyph({ size = 28 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      <path
        fill="currentColor"
        d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91 0-2.65-1.03-5.14-2.9-7.01A9.82 9.82 0 0 0 12.04 2zm.01 1.67c2.2 0 4.26.86 5.82 2.42a8.18 8.18 0 0 1 2.41 5.83c0 4.54-3.7 8.24-8.24 8.24-1.48 0-2.93-.39-4.19-1.15l-.3-.18-3.12.82.83-3.04-.2-.32a8.2 8.2 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.25-8.24zM8.53 7.53c-.16 0-.43.06-.66.31-.22.25-.87.85-.87 2.07 0 1.22.89 2.4 1.01 2.56.12.17 1.75 2.67 4.3 3.64 2.11.81 2.54.65 3 .61.46-.04 1.49-.61 1.7-1.2.21-.58.21-1.08.15-1.18-.06-.1-.22-.16-.46-.28-.25-.12-1.47-.73-1.7-.81-.22-.08-.43-.06-.61.17-.17.22-.67.81-.82.97-.15.17-.3.19-.55.06-.25-.12-1.05-.39-2-1.23-.74-.66-1.23-1.47-1.38-1.72-.15-.25-.02-.38.11-.5.12-.12.25-.31.37-.46.13-.15.17-.25.25-.41.08-.17.04-.31-.02-.43-.06-.12-.61-1.46-.84-2.01-.22-.53-.44-.45-.61-.46l-.52-.01z"
      />
    </svg>
  );
}

export function WhatsAppPopup({
  phone = PHONE_DISPLAY,
  whatsappNumber = phone.replace(/\D/g, "") || WHATSAPP_NUMBER,
}: {
  phone?: string;
  whatsappNumber?: string;
}) {
  const panelId = useId();
  const [open, setOpen] = useState(false);
  const href = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hello, I would like to chat with My Voice Is an Asset TV.")}`;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <div className="wa-dock">
      {open && (
        <div className="wa-panel" id={panelId} role="dialog" aria-label="Chat on WhatsApp">
          <div className="wa-panel-head">
            <span className="wa-panel-mark"><WhatsAppGlyph size={22} /></span>
            <div>
              <strong>My Voice Is an Asset TV</strong>
              <small>Typically replies on WhatsApp</small>
            </div>
            <button type="button" className="wa-close" onClick={() => setOpen(false)} aria-label="Close chat">
              <X size={16} />
            </button>
          </div>
          <div className="wa-panel-body">
            <p>Hi there. Have a story, idea, or opportunity? Chat with us on WhatsApp.</p>
            <span>{phone}</span>
          </div>
          <a className="wa-panel-cta" href={href} target="_blank" rel="noreferrer">
            <WhatsAppGlyph size={18} /> Start chat
          </a>
        </div>
      )}
      <button
        type="button"
        className="wa-fab"
        aria-label={open ? "Close WhatsApp chat" : "Open WhatsApp chat"}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        <WhatsAppGlyph />
      </button>
    </div>
  );
}

export function WhatsAppIcon({ size = 22 }: { size?: number }) {
  return <WhatsAppGlyph size={size} />;
}
