"use client";

import { useEffect } from "react";
import Script from "next/script";
import { usePathname } from "next/navigation";

type ScrollCraftReveal = { el: Element; from: number; to: number };
type ScrollCraftInstance = {
  layout: () => void;
  acts?: Array<{ reveals?: ScrollCraftReveal[] }>;
};
type ScrollCraftApi = {
  mount: (root: ParentNode) => ScrollCraftInstance;
  instances: ScrollCraftInstance[];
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

function tuneFounderReveal() {
  const photo = document.querySelector<HTMLElement>(".founder-photo-placeholder[data-sc-reveal]");
  if (!photo) return;
  const desktop = window.matchMedia("(min-width: 821px)").matches;
  const from = desktop ? 0.05 : 0.04;
  const to = desktop ? 0.5 : 0.38;
  photo.setAttribute("data-sc-reveal-at", `${from} ${to}`);
  window.ScrollCraft?.instances.forEach((instance) => {
    instance.acts?.forEach((act) => {
      act.reveals?.forEach((reveal) => {
        if (reveal.el === photo) {
          reveal.from = from;
          reveal.to = to;
        }
      });
    });
  });
}

function refreshScrollCraft() {
  const api = window.ScrollCraft;
  if (!api) return;
  if (!api.instances.length) {
    api.mount(document.body);
    tuneFounderReveal();
    return;
  }
  tuneFounderReveal();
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

    const onResize = () => tuneFounderReveal();
    window.addEventListener("resize", onResize);
    if (start()) {
      return () => {
        window.removeEventListener("resize", onResize);
        stopReveal();
      };
    }
    const timer = window.setInterval(() => {
      tries += 1;
      if (start() || tries > 40) window.clearInterval(timer);
    }, 50);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("resize", onResize);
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
