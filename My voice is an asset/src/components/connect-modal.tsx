"use client";

import { createContext, useCallback, useContext, useEffect, useId, useState, type ReactNode } from "react";
import { ArrowUpRight, X } from "lucide-react";
import { ContactForm } from "@/components/public-blocks";

type ConnectContextValue = {
  isOpen: boolean;
  openConnect: (reason?: string) => void;
  closeConnect: () => void;
};

const ConnectContext = createContext<ConnectContextValue | null>(null);

export function useConnect() {
  const value = useContext(ConnectContext);
  if (!value) throw new Error("useConnect must be used inside ConnectProvider");
  return value;
}

export function ConnectProvider({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const titleId = useId();

  const openConnect = useCallback((nextReason = "") => {
    setReason(nextReason);
    setOpen(true);
  }, []);
  const closeConnect = useCallback(() => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeConnect();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, closeConnect]);

  return (
    <ConnectContext.Provider value={{ isOpen: open, openConnect, closeConnect }}>
      {children}
      {open && (
        <div className="connect-popup-backdrop" role="presentation" onClick={closeConnect}>
          <section
            className="connect-popup"
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            onClick={(event) => event.stopPropagation()}
          >
            <div className="connect-popup-head">
              <div>
                <span className="section-eyebrow">LET’S CONNECT</span>
                <h2 id={titleId}>Tell us who you are.</h2>
                <p>Share your name, how we can reach you, and why you are writing. The team reviews every note.</p>
              </div>
              <button className="icon-button" type="button" onClick={closeConnect} aria-label="Close connect form">
                <X size={18} />
              </button>
            </div>
            <ContactForm key={reason || "connect"} compact initialReason={reason} onSuccess={closeConnect} />
          </section>
        </div>
      )}
    </ConnectContext.Provider>
  );
}

export function ConnectButton({
  children,
  className,
  reason = "",
  type = "button",
}: {
  children: ReactNode;
  className?: string;
  reason?: string;
  type?: "button" | "submit";
}) {
  const { openConnect } = useConnect();
  return (
    <button className={className} type={type} onClick={() => openConnect(reason)}>
      {children}
    </button>
  );
}

export function NavConnectButton() {
  const { isOpen } = useConnect();
  return (
    <ConnectButton className={`nav-subscribe${isOpen ? " is-active" : ""}`}>
      Connect <ArrowUpRight size={15} />
    </ConnectButton>
  );
}
