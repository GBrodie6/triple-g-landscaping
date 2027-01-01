"use client";

import { useState, useSyncExternalStore, type FormEvent } from "react";
import { seasons, type Season, type ServiceKey } from "@/lib/season";
import { services } from "@/lib/services";
import { site } from "@/lib/site";
import "./quote.css";

type Pick = ServiceKey | "other";

/** Things Owen needs to know for each job, so nobody has to think of them. */
const asks: Record<Pick, string[]> = {
  mowing: ["Under 1/4 acre", "About 1/2 acre", "1 acre or more", "Fenced yard", "Hills"],
  mulching: ["Front beds", "Back beds", "Tree rings", "Needs weeding first", "Shrubs to shape"],
  cleanups: ["Front yard", "Back yard", "Beds too", "Lots of oaks", "Haul leaves away"],
  snow: ["Short driveway", "Long driveway", "Walkways", "Steps", "Salt"],
  aeration: ["Thin grass", "Bare spots", "Hard soil", "Under 1/2 acre", "1/2 acre or more"],
  trees: ["A few shrubs", "Hedge", "Overgrown", "Small trees"],
  landscaping: ["New bed", "Plants", "Stone border", "Replace old shrubs", "Ongoing care"],
  other: [],
};

const digits = (v: string) => v.replace(/\D/g, "").replace(/^1(?=\d)/, "").slice(0, 10);
/** However it is typed or pasted, it comes out as (203) 555-0100. */
const asPhone = (v: string) => {
  const d = digits(v);
  if (d.length < 4) return d;
  if (d.length < 7) return `(${d.slice(0, 3)}) ${d.slice(3)}`;
  return `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}`;
};

const never = () => () => {};
const fromLink = () => new URLSearchParams(window.location.search).get("service") as Pick | null;

export default function QuoteForm({ season }: { season: Season }) {
  const lead = seasons[season].inSeason;
  const all: { key: Pick; title: string }[] = [
    ...lead.map((k) => services.find((s) => s.key === k)!),
    ...services.filter((s) => !lead.includes(s.key)),
    { key: "other" as const, title: "Something else" },
  ];
  const linked = useSyncExternalStore(never, fromLink, () => null);
  const [chosen, setChosen] = useState<Pick | null>(null);
  const pick: Pick = chosen ?? (linked && linked in asks ? linked : lead[0]);

  const [more, setMore] = useState(false);
  const top = all.slice(0, 3);
  const shown = more ? all : top.some((s) => s.key === pick) ? top : [...top, all.find((s) => s.key === pick)!];

  const [tags, setTags] = useState<string[]>([]);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [town, setTown] = useState("");
  const [details, setDetails] = useState("");
  const [left, setLeft] = useState<Record<string, boolean>>({});
  const [sent, setSent] = useState<"text" | "email" | null>(null);

  const title = all.find((s) => s.key === pick)!.title;
  const ok = { name: name.trim().length > 1, phone: digits(phone).length === 10, town: town.trim().length > 1 };
  const leave = (field: string) => setLeft((l) => ({ ...l, [field]: true }));
  const state = (field: keyof typeof ok) => (ok[field] ? "good" : left[field] ? "bad" : undefined);

  const message = [
    `Hi ${site.owner}, ${ok.name ? `it's ${name.trim()}${ok.town ? ` in ${town.trim()}` : ""}. ` : ok.town ? `I'm in ${town.trim()}. ` : ""}I'd like a quote${pick === "other" ? "" : ` for ${title.toLowerCase()}`}.`,
    tags.length ? `${tags.join(", ")}.` : "",
    details.trim(),
    ok.phone ? `You can reach me at ${phone}.` : "",
  ].filter(Boolean);

  function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const missing = (["name", "phone", "town"] as const).find((f) => !ok[f]);
    if (missing) {
      setLeft({ name: true, phone: true, town: true });
      document.getElementById(missing)?.focus();
      return;
    }
    const by = ((event.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null)?.value === "text" ? "text" : "email";
    const body = encodeURIComponent(message.join("\n"));
    window.location.href =
      by === "text"
        ? `sms:${site.phoneHref}?&body=${body}`
        : `mailto:${site.email}?subject=${encodeURIComponent(`Quote request from ${name.trim()} (${title})`)}&body=${body}`;
    setSent(by);
  }

  return (
    <form onSubmit={send} id="quote" className="quote" noValidate>
      <h3>Or send the details</h3>

      <fieldset>
        <legend>What do you need?</legend>
        <div className="quote-chips">
          {shown.map((s) => (
            <label key={s.key}>
              <input type="radio" name="service" value={s.key} checked={s.key === pick} onChange={() => { setChosen(s.key); setTags([]); }} />
              <span>{s.title}</span>
            </label>
          ))}
          {more ? null : <button type="button" onClick={() => setMore(true)} aria-expanded={false}>More services</button>}
        </div>
      </fieldset>

      {asks[pick].length ? (
        <fieldset key={pick} className="quote-tags">
          <legend>Tap any that fit <small>(optional)</small></legend>
          <div className="quote-chips">
            {asks[pick].map((t) => (
              <label key={t}>
                <input type="checkbox" checked={tags.includes(t)} onChange={() => setTags((l) => (l.includes(t) ? l.filter((x) => x !== t) : [...l, t]))} />
                <span>{t}</span>
              </label>
            ))}
          </div>
        </fieldset>
      ) : null}

      <div className="quote-two">
        <div className="quote-field" data-state={state("name")}>
          <label htmlFor="name">Name</label>
          <input id="name" autoComplete="name" autoCapitalize="words" enterKeyHint="next" required value={name} onChange={(e) => setName(e.target.value)} onBlur={() => name && leave("name")} aria-invalid={state("name") === "bad"} aria-describedby="name-help" />
          <p id="name-help">{state("name") === "bad" ? "Add your name so Owen knows who is asking." : ""}</p>
        </div>
        <div className="quote-field" data-state={state("phone")}>
          <label htmlFor="phone">Phone</label>
          <input
            id="phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            enterKeyHint="next"
            required
            value={phone}
            onChange={(e) => {
              const at = e.target.selectionStart ?? 0;
              // Only tidy while typing at the end, so fixing a digit in the middle never moves the cursor.
              setPhone(at === e.target.value.length && e.target.value.length > phone.length ? asPhone(e.target.value) : e.target.value);
            }}
            onBlur={() => { setPhone(asPhone(phone)); if (phone) leave("phone"); }}
            aria-invalid={state("phone") === "bad"}
            aria-describedby="phone-help"
          />
          <p id="phone-help">{state("phone") === "bad" ? (phone ? "That needs 10 digits, with the area code." : "Add a number Owen can call or text.") : ""}</p>
        </div>
      </div>

      <div className="quote-field" data-state={state("town")}>
        <label htmlFor="town">Town</label>
        <input id="town" autoComplete="address-level2" autoCapitalize="words" enterKeyHint="next" required value={town} onChange={(e) => setTown(e.target.value)} onBlur={() => town && leave("town")} aria-invalid={state("town") === "bad"} aria-describedby="town-help" />
        <p id="town-help">{state("town") === "bad" ? "Add your town, or tap one below." : ""}</p>
        <div className="quote-chips quote-towns" role="group" aria-label="Towns we work in">
          {site.serviceArea.map((t) => (
            <button key={t} type="button" aria-pressed={town === t} onClick={() => setTown(t)}>{t}</button>
          ))}
        </div>
      </div>

      <div className="quote-field">
        <label htmlFor="details">Anything else? <small>(optional)</small></label>
        <textarea id="details" rows={3} value={details} onChange={(e) => setDetails(e.target.value)} />
      </div>

      <div className="quote-message" aria-hidden="true">
        <span>Your message to {site.owner}</span>
        <p>{message.map((line) => <span key={line}>{line} </span>)}</p>
      </div>

      <div className="quote-send">
        <button type="submit" value="email">{sent === "email" ? <Check /> : null}{sent === "email" ? "Opened in your email" : "Email it"}</button>
        <button type="submit" value="text">{sent === "text" ? <Check /> : null}{sent === "text" ? "Opened in your texts" : "Text it"}</button>
      </div>
      <p role="status" className="quote-after">
        {sent
          ? `Press send there and ${site.owner} gets it. If nothing opened, call ${site.phoneDisplay}.`
          : "This opens your own texts or email with the message filled in. Nothing goes out until you press send there."}
      </p>
    </form>
  );
}

function Check() {
  return (
    <svg className="sent-check" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M4.5 12.5l5 5 10-11" />
    </svg>
  );
}
