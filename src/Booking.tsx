import { useRef, useState, useEffect } from "react";
import { menus, times } from "./data";
const dateNow = () =>
  new Date(
    new Date().toLocaleDateString("en-US", { timeZone: "America/Los_Angeles" }),
  );
const add = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
const label = (d: Date) =>
  d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
const read = (key: string) => Number(sessionStorage.getItem(key) || 0);
export default function Booking({
  initial,
  close,
}: {
  initial: number;
  close: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    ref.current?.showModal();
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);
  const first = add(dateNow(), 1),
    last = add(first, 59);
  const [date, setDate] = useState(
    first.getDay() === 1 ? add(first, 1) : first,
  );
  const [month, setMonth] = useState(
    new Date(date.getFullYear(), date.getMonth(), 1),
  );
  const [counter, setCounter] = useState(initial >= 0),
    [choice, setChoice] = useState(Math.max(0, initial)),
    [party, setParty] = useState(2),
    [slot, setSlot] = useState(-1),
    [done, setDone] = useState(""),
    [note, setNote] = useState("");
  const menu = menus[choice],
    capacity = counter ? 8 : 24;
  const key = (i: number) => ["sumi", counter, label(date), i].join("-");
  const seats = (i: number) =>
    Math.max(
      0,
      (date.getDate() + i) % 6 === 0
        ? 0
        : capacity - ((date.getDate() * 5 + i * 3) % capacity) - read(key(i)),
    );
  const wait = seats(slot) < party;
  function confirm() {
    if (
      slot < 0 ||
      date <= dateNow() ||
      date > last ||
      date.getDay() === 1 ||
      party > capacity
    )
      return;
    if (!wait)
      sessionStorage.setItem(key(slot), String(read(key(slot)) + party));
    setDone(
      wait
        ? "Added to the simulated waitlist"
        : "Simulated reservation confirmed",
    );
    ref.current?.scrollTo(0, 0);
  }
  const change = (n: number) =>
    new Date(month.getFullYear(), month.getMonth() + n, 1);
  const summary = (
    <div className="summary">
      <strong>
        {counter ? menu.name + " omakase" : "Dining room"} · {party}{" "}
        {party === 1 ? "guest" : "guests"}
      </strong>
      <p>
        {label(date)} · {times[slot] || "Choose a time"}
        <br />
        {counter
          ? "Estimated menu total $" +
            menu.price * party +
            " before tax and tip"
          : "À la carte · Estimated $" + party * 85 + " before tax and tip"}
      </p>
      {done && note && <p>Dietary notes — {note}</p>}
    </div>
  );
  return (
    <dialog
      ref={ref}
      aria-label="Reservations"
      onCancel={close}
      onClick={(e) => {
        if (e.target === ref.current) close();
      }}
    >
      <div className="booking">
        <div className="between">
          <span className="label">SUMI / Reservations</span>
          <button
            aria-label="Close reservations"
            className="circle"
            onClick={close}
          >
            ×
          </button>
        </div>
        {done ? (
          <>
            <h3>{done}</h3>
            {summary}
            <p>
              This is a portfolio simulation. No real booking or waitlist
              request was sent.
            </p>
            <button className="solid" onClick={close}>
              Done
            </button>
          </>
        ) : (
          <>
            <h3>Reserve a table</h3>
            <p>Simulation only · No information is sent.</p>
            <div className="options">
              {["Dining room", "Omakase counter"].map((s, i) => (
                <button
                  key={s}
                  aria-pressed={counter === !!i}
                  onClick={() => {
                    setCounter(!!i);
                    setParty(Math.min(party, i ? 8 : 24));
                    setSlot(-1);
                  }}
                >
                  {s}
                </button>
              ))}
            </div>
            {counter && (
              <div className="options">
                {menus.map((m, i) => (
                  <button
                    key={i}
                    aria-pressed={i === choice}
                    onClick={() => setChoice(i)}
                  >
                    {m.name} · ${m.price}
                  </button>
                ))}
              </div>
            )}
            <div className="between">
              <b>Party size</b>
              <div className="step">
                <button
                  aria-label="Remove guest"
                  disabled={party === 1}
                  onClick={() => setParty(party - 1)}
                >
                  −
                </button>
                {party}
                <button
                  disabled={party === capacity}
                  aria-label="Add guest"
                  onClick={() => setParty(party + 1)}
                >
                  +
                </button>
              </div>
            </div>
            <div className="between">
              <button
                className="circle"
                aria-label="Previous month"
                disabled={month <= first}
                onClick={() => setMonth(change(-1))}
              >
                ←
              </button>
              <b aria-live="polite">
                {month.toLocaleDateString("en-US", {
                  month: "long",
                  year: "numeric",
                })}
              </b>
              <button
                className="circle"
                aria-label="Next month"
                disabled={change(1) > last}
                onClick={() => setMonth(change(1))}
              >
                →
              </button>
            </div>
            <div
              className="calendar"
              onKeyDown={(e) => {
                const n: Record<string, number> = {
                  ArrowLeft: -1,
                  ArrowRight: 1,
                  ArrowDown: 7,
                  ArrowUp: -7,
                };
                if (!n[e.key]) return;
                e.preventDefault();
                const buttons = Array.from(
                  e.currentTarget.querySelectorAll("button"),
                );
                let j =
                  buttons.indexOf(e.target as HTMLButtonElement) + n[e.key];
                while (buttons[j]?.disabled) j += Math.sign(n[e.key]);
                buttons[j]?.focus();
              }}
            >
              {"SMTWTFS".split("").map((s, i) => (
                <small key={i}>{s}</small>
              ))}
              {Array.from({ length: month.getDay() }, (_, i) => (
                <span key={"blank" + i} />
              ))}
              {Array.from({ length: add(change(1), -1).getDate() }, (_, i) => {
                const d = add(month, i);
                return (
                  <button
                    key={i}
                    disabled={d < first || d > last || d.getDay() === 1}
                    aria-label={label(d)}
                    aria-pressed={+date === +d}
                    onClick={() => {
                      setDate(d);
                      setSlot(-1);
                    }}
                  >
                    {i + 1}
                  </button>
                );
              })}
            </div>
            <p>Next 60 days · Closed Mondays · Pacific time</p>
            <div className="options">
              {times.map((t, i) => (
                <button
                  key={i}
                  aria-pressed={slot === i}
                  onClick={() => setSlot(i)}
                >
                  {t}
                  <small>
                    {seats(i)} left {seats(i) < party ? "· Waitlist" : ""}
                  </small>
                </button>
              ))}
            </div>
            <label>
              Dietary preferences (optional)
              <textarea
                value={note}
                maxLength={240}
                onChange={(e) => setNote(e.target.value)}
              />
            </label>
            {summary}
            <button className="solid" disabled={slot < 0} onClick={confirm}>
              {slot >= 0 && wait
                ? "Join simulated waitlist"
                : "Confirm simulated reservation"}
            </button>
          </>
        )}
      </div>
    </dialog>
  );
}
