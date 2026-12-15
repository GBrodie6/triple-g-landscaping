"use client";

import { useEffect, useState } from "react";
import { site } from "@/lib/site";
import { MessageIcon, PhoneIcon } from "./Icons";

/**
 * Call and Text buttons fixed to the bottom of the screen on phones. Shows
 * once the hero buttons have scrolled away, and hides again over the contact
 * section, where the same buttons are already on screen.
 */
export default function MobileCallBar() {
  const [pastHero, setPastHero] = useState(false);
  const [atContact, setAtContact] = useState(false);

  useEffect(() => {
    const hero = document.getElementById("top");
    const contact = document.getElementById("contact");
    if (!hero || !contact || typeof IntersectionObserver === "undefined") return;

    const heroObs = new IntersectionObserver(
      ([entry]) => setPastHero(!entry.isIntersecting),
      { threshold: 0.15 },
    );
    const contactObs = new IntersectionObserver(
      ([entry]) => setAtContact(entry.isIntersecting),
      { rootMargin: "0px 0px -35% 0px" },
    );
    heroObs.observe(hero);
    contactObs.observe(contact);
    return () => {
      heroObs.disconnect();
      contactObs.disconnect();
    };
  }, []);

  const visible = pastHero && !atContact;

  return (
    <div
      className="call-bar fixed inset-x-0 bottom-0 z-40 border-t border-stone/15 bg-night/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur md:hidden"
      data-visible={visible ? "" : undefined}
      data-surface="dark"
      aria-hidden={!visible || undefined}
      inert={!visible}
    >
      <div className="flex gap-3">
        <a
          href={`tel:${site.phoneHref}`}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl bg-sage-light font-display text-base font-extrabold text-night"
        >
          <PhoneIcon className="size-5" />
          Call
        </a>
        <a
          href={`sms:${site.phoneHref}`}
          className="flex min-h-12 flex-1 items-center justify-center gap-2 rounded-xl border-2 border-sage/60 font-display text-base font-extrabold text-stone-light"
        >
          <MessageIcon className="size-5" />
          Text
        </a>
      </div>
    </div>
  );
}
