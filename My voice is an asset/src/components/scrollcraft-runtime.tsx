"use client";

import { useEffect } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

type ScrollCraftApi = {
  mount: (root: ParentNode) => { layout: () => void };
  instances: Array<{ layout: () => void }>;
};

declare global {
  interface Window {
    ScrollCraft?: ScrollCraftApi;
  }
}

function revealInView(root: ParentNode) {
  const nodes = root.querySelectorAll("[data-sc-in]:not(.sc-in)");
  if (!nodes.length) return () => undefined;

  if (!("IntersectionObserver" in window)) {
    nodes.forEach((el) => el.classList.add("sc-in"));
    return () => undefined;
  }

  const io = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target as HTMLElement;
        el.classList.add("sc-in");
        const stagger = parseFloat(el.getAttribute("data-sc-stagger") || "");
        if (!Number.isNaN(stagger)) {
          Array.from(el.children).forEach((kid, index) => {
            const child = kid as HTMLElement;
            child.style.transitionDelay = `${index * stagger}ms`;
            child.classList.add("sc-in");
          });
        }
        io.unobserve(el);
      });
    },
    { rootMargin: "0px 0px -12% 0px", threshold: 0.01 },
  );

  nodes.forEach((el) => io.observe(el));
  return () => io.disconnect();
}

function refreshScrollCraft() {
  const api = window.ScrollCraft;
  if (!api) return;
  if (!api.instances.length) {
    api.mount(document.body);
    return;
  }
  api.instances.forEach((instance) => instance.layout());
}

export function ScrollCraftRuntime() {
  const pathname = usePathname();

  useEffect(() => {
    let stopReveal: () => void = () => {};
    let tries = 0;
    const start = () => {
      if (!window.ScrollCraft) return false;
      refreshScrollCraft();
      stopReveal();
      stopReveal = revealInView(document.body);
      return true;
    };

    if (start()) return () => stopReveal();
    const timer = window.setInterval(() => {
      tries += 1;
      if (start() || tries > 40) window.clearInterval(timer);
    }, 50);
    return () => {
      window.clearInterval(timer);
      stopReveal();
    };
  }, [pathname]);

  return (
    <Script
      src="/scrollcraft.js"
      strategy="afterInteractive"
      onLoad={() => {
        refreshScrollCraft();
      }}
    />
  );
}
