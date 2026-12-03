"use client";

import { useEffect } from "react";
import { goToForm } from "./tracking";

/**
 * The page's behaviour on the server-rendered markup, as in the original script: sections
 * revealed as they scroll in (.rv), every "#prenota" link leading to the form at the top, and
 * the dots under the feature cards (a swipeable row on smartphones).
 */
export function PageEffects() {
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) =>
        es.forEach((en) => {
          if (en.isIntersecting) {
            en.target.classList.add("in");
            io.unobserve(en.target);
          }
        }),
      { threshold: 0.12, rootMargin: "0px 0px -40px 0px" },
    );
    document.querySelectorAll(".gto .rv").forEach((el) => io.observe(el));

    const onClick = (e: MouseEvent) => {
      const a = (e.target as Element | null)?.closest<HTMLAnchorElement>('.gto a[href="#prenota"]');
      if (!a || e.defaultPrevented) return;
      e.preventDefault();
      goToForm(a.dataset.cta || a.id);
    };
    document.addEventListener("click", onClick);

    const fe = document.querySelector<HTMLElement>(".gto .feat");
    const dots = [...document.querySelectorAll(".gto #fdots i")];
    const onScroll = () => {
      if (!fe) return;
      const left = fe.getBoundingClientRect().left;
      let k = 0;
      let best = 1e9;
      [...fe.children].forEach((c, i) => {
        const d = Math.abs(c.getBoundingClientRect().left - left - 18);
        if (d < best) {
          best = d;
          k = i;
        }
      });
      dots.forEach((d, i) => d.classList.toggle("on", i === k));
    };
    fe?.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      io.disconnect();
      document.removeEventListener("click", onClick);
      fe?.removeEventListener("scroll", onScroll);
    };
  }, []);
  return null;
}
