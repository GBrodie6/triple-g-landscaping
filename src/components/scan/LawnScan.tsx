"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { findGrass, findLots, getPlan, say, sqftOf, SIZE, type Ground, type Lot, type Plan } from "@/lib/lawn";
import type { ServiceKey } from "@/lib/season";
import { services } from "@/lib/services";
import { site } from "@/lib/site";
import Sample from "./Sample";
import { mowMap, paint, type MowMap } from "./mow-map";
import "../quote.css";
import "./scan.css";

type Step = "ask" | "load" | "mow" | "done";
type Found = { lot: Lot; plan: Plan };

const MOW_TIME = 4600;
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Type an address, see the lot from above, and watch the grass get measured.
 * The result goes into a text or email to Owen. Nothing is sent from here, and
 * no price is shown, because only Owen sets those.
 */
export default function LawnScan({ children }: { children: ReactNode }) {
  const list = useId();
  const [typed, setTyped] = useState("");
  const [lots, setLots] = useState<Lot[] | null>(null);
  const [at, setAt] = useState(-1);
  const [step, setStep] = useState<Step>("ask");
  const [found, setFound] = useState<Found | null>(null);
  const [trouble, setTrouble] = useState("");
  const [sqft, setSqft] = useState(0);
  const [brush, setBrush] = useState<"add" | "take" | null>(null);
  const [past, setPast] = useState<Ground[]>([]);
  const [jobs, setJobs] = useState<ServiceKey[]>(["mowing"]);
  const [sent, setSent] = useState<"text" | "email" | null>(null);

  const photo = useRef<HTMLCanvasElement>(null);
  const grass = useRef<HTMLCanvasElement>(null);
  const mower = useRef<HTMLDivElement>(null);
  const count = useRef<HTMLElement>(null);
  const view = useRef<HTMLDivElement>(null);
  const ground = useRef<Ground | null>(null);
  const going = useRef<AbortController | null>(null);

  // Suggestions while typing.
  useEffect(() => {
    if (step !== "ask") return;
    const ctrl = new AbortController();
    const t = setTimeout(() => {
      if (!/^\s*\d+[a-z]?\s+[a-z]{2}/i.test(typed)) { setLots(null); return; }
      findLots(typed, ctrl.signal)
        .then((l) => { setLots(l); setAt(-1); setTrouble(""); })
        .catch(() => { if (!ctrl.signal.aborted) { setLots(null); setTrouble("The town map is not answering. Try again in a minute, or use the quote form."); } });
    }, 260);
    return () => { clearTimeout(t); ctrl.abort(); };
  }, [typed, step]);

  useEffect(() => () => going.current?.abort(), []);

  const choose = async (lot: Lot) => {
    going.current?.abort();
    const ctrl = (going.current = new AbortController());
    setTyped(`${lot.street}, ${lot.town}`);
    setLots(null);
    setTrouble("");
    setBrush(null);
    setPast([]);
    setSent(null);
    setSqft(0);
    setFound(null);
    setStep("load");
    if (window.innerWidth < 1024) view.current?.scrollIntoView({ block: "center", behavior: calm() ? "auto" : "smooth" });
    try {
      const plan = await getPlan(lot, ctrl.signal);
      ground.current = findGrass(plan);
      if (ctrl.signal.aborted) return;
      setFound({ lot, plan });
      setStep("mow");
    } catch {
      if (ctrl.signal.aborted) return;
      setStep("ask");
      setTrouble("The aerial photo did not load. Try again, or send Owen the address with the quote form.");
    }
  };

  // The photo goes down, then the mower stripes the grass and the number climbs with it.
  useEffect(() => {
    if (!found || !ground.current) return;
    const { plan } = found;
    const pic = photo.current!;
    const scale = pic.width / SIZE;
    const g = pic.getContext("2d")!;
    g.drawImage(plan.photo, 0, 0, pic.width, pic.height);
    // What is not the lot goes quiet.
    g.fillStyle = "rgba(14, 24, 8, 0.56)";
    g.beginPath();
    g.rect(0, 0, pic.width, pic.height);
    for (const r of plan.rings) { r.forEach(([x, y], i) => (i ? g.lineTo(x * scale, y * scale) : g.moveTo(x * scale, y * scale))); g.closePath(); }
    g.fill("evenodd");

    const map: MowMap = mowMap(ground.current, plan.grain);
    const all = sqftOf(ground.current, plan.grain);
    const cv = grass.current!.getContext("2d")!;
    const finish = () => { paint(cv, map, 1); setSqft(all); setStep("done"); };
    if (calm() || !map.rows.length) { const t = setTimeout(finish, 0); return () => clearTimeout(t); }
    let raf = 0;
    let begun = 0;
    const frame = (now: number) => {
      begun ||= now + 1300; // the outline is drawn first
      const t = Math.min(1, Math.max(0, (now - begun) / MOW_TIME));
      const spot = paint(cv, map, t);
      const m = mower.current;
      if (m) {
        m.style.left = `${(spot.x / SIZE) * 100}%`;
        m.style.top = `${(spot.y / SIZE) * 100}%`;
        m.style.width = `${(map.band / SIZE) * 125}%`;
        m.style.rotate = spot.way > 0 ? "90deg" : "-90deg";
        m.toggleAttribute("data-on", t > 0 && t < 1);
      }
      if (count.current) count.current.textContent = say(all * spot.done);
      if (t < 1) raf = requestAnimationFrame(frame);
      else finish();
    };
    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [found]);

  // Fixing the picture by hand.
  const stroke = useRef<{ id: number; x: number; y: number } | null>(null);
  const repaint = () => {
    if (!found || !ground.current) return;
    paint(grass.current!.getContext("2d")!, mowMap(ground.current, found.plan.grain), 1);
    setSqft(sqftOf(ground.current, found.plan.grain));
    setSent(null);
  };
  const dab = (x0: number, y0: number, x1: number, y1: number) => {
    const g = ground.current!;
    const r = Math.max(13, 1.5 / found!.plan.grain);
    const steps = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / (r / 2)));
    for (let s = 0; s <= steps; s++) {
      const cx = x0 + ((x1 - x0) * s) / steps;
      const cy = y0 + ((y1 - y0) * s) / steps;
      for (let y = Math.max(0, Math.floor(cy - r)); y < Math.min(SIZE, cy + r); y++) {
        for (let x = Math.max(0, Math.floor(cx - r)); x < Math.min(SIZE, cx + r); x++) {
          const i = y * SIZE + x;
          if (g[i] && (x - cx) ** 2 + (y - cy) ** 2 < r * r) g[i] = brush === "add" ? 3 : 1;
        }
      }
    }
  };
  const spotOf = (e: React.PointerEvent) => {
    const b = e.currentTarget.getBoundingClientRect();
    return { x: ((e.clientX - b.left) / b.width) * SIZE, y: ((e.clientY - b.top) / b.height) * SIZE };
  };
  const frameDue = useRef(0);
  const down = (e: React.PointerEvent) => {
    if (!brush || step !== "done" || e.button !== 0) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    const before = ground.current!.slice();
    setPast((p) => [...p.slice(-11), before]);
    const s = spotOf(e);
    stroke.current = { id: e.pointerId, ...s };
    dab(s.x, s.y, s.x, s.y);
    repaint();
  };
  const move = (e: React.PointerEvent) => {
    const from = stroke.current;
    if (!from || from.id !== e.pointerId) return;
    const s = spotOf(e);
    dab(from.x, from.y, s.x, s.y);
    stroke.current = { id: e.pointerId, ...s };
    if (!frameDue.current) frameDue.current = requestAnimationFrame(() => { frameDue.current = 0; repaint(); });
  };
  const up = () => { stroke.current = null; };
  const undo = () => {
    const last = past.at(-1);
    if (!last) return;
    ground.current = last;
    setPast((p) => p.slice(0, -1));
    repaint();
  };

  const names = jobs.map((k) => services.find((s) => s.key === k)!.title.toLowerCase());
  const wants = names.length > 1 ? `${names.slice(0, -1).join(", ")} and ${names.at(-1)}` : names[0];
  const message = found
    ? `Hi ${site.owner}, I'd like a quote${wants ? ` for ${wants}` : ""} at ${found.lot.street}, ${found.lot.town}. The lawn measured about ${say(sqft)} square feet on your site${found.lot.acres ? `, on a ${found.lot.acres} acre lot` : ""}.`
    : "";
  const send = (by: "text" | "email") => {
    const body = encodeURIComponent(message);
    window.location.href = by === "text" ? `sms:${site.phoneHref}?&body=${body}` : `mailto:${site.email}?subject=${encodeURIComponent(`Quote request for ${found!.lot.street}, ${found!.lot.town}`)}&body=${body}`;
    setSent(by);
  };

  const open = step === "ask" && lots !== null;
  return (
    <div className="scan" data-step={step}>
      <div className="scan-side">
        <div>{children}</div>
        <form
          role="search"
          onSubmit={(e) => { e.preventDefault(); const l = lots?.[Math.max(0, at)]; if (l) void choose(l); else if (!lots) setTrouble("Start with the house number, then the street."); }}
        >
          <label htmlFor={`${list}-in`}>Your address</label>
          <div className="scan-box">
            <input
              id={`${list}-in`}
              value={typed}
              onChange={(e) => { setTyped(e.target.value); setStep("ask"); setFound(null); setTrouble(""); }}
              onKeyDown={(e) => {
                if (!lots?.length) return;
                if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); setAt((i) => (i + (e.key === "ArrowDown" ? 1 : lots.length - (i < 0 ? 0 : 1)) + lots.length) % lots.length); }
                if (e.key === "Escape") setLots(null);
              }}
              placeholder="12 Main St, Madison"
              autoComplete="street-address"
              autoCapitalize="words"
              enterKeyHint="search"
              maxLength={80}
              role="combobox"
              aria-expanded={open}
              aria-controls={list}
              aria-autocomplete="list"
              aria-activedescendant={at >= 0 ? `${list}-${at}` : undefined}
            />
            <button type="submit">Measure</button>
          </div>
          <ul id={list} role="listbox" aria-label="Addresses" className="scan-list" hidden={!open || !lots?.length}>
            {lots?.map((l, i) => (
              <li key={l.id} id={`${list}-${i}`} role="option" aria-selected={i === at} style={{ "--i": i } as React.CSSProperties} onPointerDown={(e) => e.preventDefault()} onClick={() => void choose(l)}>
                <b>{l.street}</b> {l.town}
              </li>
            ))}
          </ul>
          <p role="status" className="scan-help">
            {trouble || (open && lots?.length === 0 ? "No match in the towns we work in. Check the number and the street." : step === "load" ? "Finding your lot and the aerial photo." : step === "ask" ? `We work in ${site.serviceArea.slice(0, -1).join(", ")} and ${site.serviceArea.at(-1)}.` : "")}
          </p>
        </form>

      </div>

      <div className="scan-main">
        <div ref={view} className="scan-view" data-brush={brush ?? undefined} onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}>
          {found ? null : <Sample busy={step === "load"} />}
          <canvas ref={photo} width={1000} height={1000} className="scan-photo" aria-hidden="true" />
          <canvas ref={grass} width={SIZE} height={SIZE} className="scan-grass" role="img" aria-label={step === "done" ? `Your lot from above, with about ${say(sqft)} square feet of lawn marked` : "Your lot from above"} />
          {found ? (
            <svg viewBox={`0 0 ${SIZE} ${SIZE}`} className="scan-edge" aria-hidden="true">
              {found.plan.rings.map((r, i) => <path key={i} pathLength="1" d={`M${r.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join("L")}Z`} />)}
            </svg>
          ) : null}
          <div ref={mower} className="scan-mower" aria-hidden="true"><Mower /></div>
        </div>
        {step === "done" ? (
          <div className="scan-tools">
            <button type="button" aria-pressed={brush === "add"} onClick={() => setBrush(brush === "add" ? null : "add")}>Add lawn</button>
            <button type="button" aria-pressed={brush === "take"} onClick={() => setBrush(brush === "take" ? null : "take")}>Take away</button>
            <button type="button" onClick={undo} disabled={!past.length}>Undo</button>
            <p>{brush === "add" ? "Draw over grass it missed." : brush === "take" ? "Draw over anything that is not lawn." : "Something off? Fix it with these."}</p>
          </div>
        ) : null}
        {found ? <p className="scan-credit">Photo: USDA, from CT ECO at UConn. Lot lines: State of Connecticut, not a survey.</p> : null}
      </div>

      <div className="scan-after">
        {step === "mow" || step === "done" ? (
          <div className="scan-out">
            <p className="scan-size"><strong ref={count}>{step === "done" ? say(sqft) : "0"}</strong> square feet of lawn</p>
            <p className="scan-lot">{found?.lot.acres ? `On a ${found.lot.acres} acre lot in ${found.lot.town}. ` : ""}Measured from a 2023 aerial photo, so it is close, not exact.</p>
          </div>
        ) : null}

        {step === "done" ? (
          <div className="scan-next">
            <fieldset>
              <legend>What do you need?</legend>
              <div className="quote-chips">
                {services.map((s) => (
                  <label key={s.key}>
                    <input type="checkbox" checked={jobs.includes(s.key)} onChange={() => { setJobs((j) => (j.includes(s.key) ? j.filter((k) => k !== s.key) : [...j, s.key])); setSent(null); }} />
                    <span>{s.title}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <p className="scan-message">{message}</p>
            <div className="quote-send">
              <button type="button" value="email" onClick={() => send("email")}>{sent === "email" ? "Opened in your email" : "Email it"}</button>
              <button type="button" value="text" onClick={() => send("text")}>{sent === "text" ? "Opened in your texts" : "Text it"}</button>
            </div>
            <p role="status" className="scan-help">{sent ? `Press send there and ${site.owner} gets it. If nothing opened, call ${site.phoneDisplay}.` : `This opens your own texts or email. The quote is free, and ${site.owner} gives you the price.`}</p>
          </div>
        ) : null}
      </div>
    </div>
  );
}

/** A zero-turn from above, facing up. */
export function Mower() {
  return (
    <svg viewBox="0 0 48 60">
      <rect x="2" y="17" width="44" height="21" rx="6" fill="#f08a1d" />
      <path d="M46 21l6 3v10l-6 2z" fill="#26282a" />
      <rect x="9" y="1" width="7" height="12" rx="2.5" fill="#1b1d1f" /><rect x="32" y="1" width="7" height="12" rx="2.5" fill="#1b1d1f" />
      <path d="M12.500 9v10M35.500 9v10" stroke="#3a3d40" strokeWidth="3" />
      <rect x="3" y="36" width="10" height="19" rx="3" fill="#1b1d1f" /><rect x="35" y="36" width="10" height="19" rx="3" fill="#1b1d1f" />
      <rect x="14" y="24" width="20" height="34" rx="5" fill="#2b2e31" />
      <circle cx="24" cy="36" r="8" fill="#2f6b34" /><path d="M17 33a8 8 0 0 1 14 0l-7-5z" fill="#224f27" />
    </svg>
  );
}
