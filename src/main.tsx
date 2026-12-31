import { useState } from "react";
import { flushSync } from "react-dom";
import { createRoot } from "react-dom/client";
import { motion, MotionConfig } from "motion/react";
import "@fontsource-variable/cormorant-garamond";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/instrument-sans";
import "./style.css";
import Booking from "./Booking";
import {
  categories,
  dishes,
  diets,
  seasons,
  menus,
  courses,
  hours,
} from "./data";

const asset = (file: string) =>
  (window as Window & { sumiFiles?: Record<string, string> }).sumiFiles?.[
    file
  ] ?? "./" + file;
function Arrow({ angle = 0 }) {
  return (
    <svg
      aria-hidden="true"
      width="21"
      height="21"
      viewBox="0 0 24 24"
      style={{ transform: "rotate(" + angle + "deg)" }}
      fill="none"
      stroke="currentColor"
      strokeWidth="1.35"
    >
      <path d="M3 12h18m-7-7 7 7-7 7" />
    </svg>
  );
}
function Brand() {
  return (
    <a className="brand" href="#home">
      <svg
        aria-hidden="true"
        viewBox="0 0 48 48"
        width="43"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.6"
      >
        <clipPath id="disc">
          <circle cx="24" cy="24" r="21" />
        </clipPath>
        <circle cx="24" cy="24" r="21" />
        <g clipPath="url(#disc)">
          {[0, 5, 10, 15, 20, 25, 30].map((y) => (
            <path
              key={y}
              transform={"translate(0 " + y + ")"}
              d="M-3 17Q10 3 24 15T51 13"
            />
          ))}
        </g>
      </svg>
      SUMI
    </a>
  );
}
const seal = <img className="seal" alt="" src={asset("seal.svg")} />;
function Photo({ id, alt = "" }: { id: string; alt?: string }) {
  return (
    <motion.img
      loading="lazy"
      initial={{ opacity: 0.3 }}
      whileInView={{ opacity: 1 }}
      viewport={{ once: true }}
      transition={{ duration: 0.65 }}
      src={asset(id + ".webp")}
      alt={alt}
    />
  );
}
type Book = (index?: number) => void;
function Navigation({ book }: { book: Book }) {
  const [open, setOpen] = useState(false);
  return (
    <header
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
      }}
      onKeyDown={(e) => {
        if (e.key === "Escape") {
          setOpen(false);
          e.currentTarget.querySelector<HTMLButtonElement>(".toggle")?.focus();
        }
      }}
    >
      <Brand />
      <button
        className="outline"
        onClick={() => {
          setOpen(false);
          book();
        }}
      >
        Reservations <Arrow angle={-45} />
      </button>
      <button
        aria-label="Toggle navigation"
        aria-expanded={open}
        className="toggle"
        onClick={() => setOpen(!open)}
      >
        {open ? (
          "×"
        ) : (
          <svg width="26" height="18" stroke="currentColor">
            <path d="M0 5h26M0 13h26" />
          </svg>
        )}
      </button>
      <nav className={open ? "show" : ""}>
        {["Philosophy", "Menu", "Omakase", "Visit"].map((n) => (
          <a
            key={n}
            href={"#" + n.toLowerCase()}
            onClick={() => setOpen(false)}
          >
            {n}
          </a>
        ))}
      </nav>
    </header>
  );
}
function Hero({ book }: { book: Book }) {
  const [slide, set] = useState(0);
  return (
    <section id="home" className="hero dark">
      <div className="back">
        {["hero", "sashimi", "cod"].map((id, i) => (
          <picture key={id} className={slide === i ? "active" : ""}>
            {!i && (
              <source
                media="(max-width: 700px)"
                srcSet={asset("mobile.webp")}
              />
            )}
            <img
              alt={
                [
                  "Bluefin nigiri on charcoal stoneware",
                  "Seasonal sashimi",
                  "Grilled black cod",
                ][i]
              }
              aria-hidden={slide !== i}
              fetchPriority={i ? "low" : "high"}
              src={asset(id + ".webp")}
            />
          </picture>
        ))}
      </div>
      <Navigation book={book} />
      <div className="intro">
        <div className="label">Japanese Cuisine &amp; Omakase</div>
        <h1>SUMI{seal}</h1>
        <em>An expression of the season.</em>
        <div className="actions">
          <button className="solid" onClick={() => book()}>
            Reserve a table <Arrow angle={-45} />
          </button>
          <a className="under" href="#menu">
            Explore the menu <Arrow angle={90} />
          </a>
        </div>
      </div>
      <div className="base between">
        <a href="#visit" className="label">
          <svg
            width="17"
            height="21"
            viewBox="0 0 18 22"
            stroke="currentColor"
            fill="none"
          >
            <path d="M9 21S1.5 12 1.5 9a7.5 7.5 0 1 1 15 0Q16.5 12 9 21Z" />
            <circle cx="9" cy="9" r="2.6" />
          </svg>
          San Francisco, CA
        </a>
        <div className="slides">
          <span aria-live="polite">0{slide + 1}</span>
          <i>
            <b style={{ width: ((slide + 1) * 100) / 3 + "%" }} />
          </i>
          03
          {[-1, 1].map((n) => (
            <button
              key={n}
              className="circle"
              aria-label={n < 0 ? "Previous photograph" : "Next photograph"}
              onClick={() => set((slide + n + 3) % 3)}
            >
              <Arrow angle={n < 0 ? 180 : 0} />
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
function Menu() {
  const [cat, set] = useState(0),
    [filter, show] = useState(false),
    [tags, update] = useState<string[]>([]),
    [exclude, omit] = useState(""),
    [selected, select] = useState("");
  const terms = exclude
    .toLowerCase()
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
  const valid = dishes.filter(
    (d) =>
      tags.every((t) => d.tags.includes(t)) &&
      !terms.some((t) =>
        [d.ingredients, d.name, d.desc].join(" ").toLowerCase().includes(t),
      ),
  );
  const group = valid.filter((d) => d.c === cat);
  const chosen = group.find((d) => d.name === selected);
  const featured = chosen ?? group[0];
  const active = terms.length + tags.length;
  return (
    <section id="menu" className="pad">
      <div className="between">
        <h2>The menu</h2>
        <button
          className="under"
          aria-expanded={filter}
          onClick={() => show(!filter)}
        >
          Filters {active || ""} {filter ? "−" : "+"}
        </button>
      </div>
      {filter && (
        <div className="filters">
          {diets.map((t) => (
            <label key={t}>
              <input
                type="checkbox"
                checked={tags.includes(t)}
                onChange={() =>
                  update(
                    tags.includes(t)
                      ? tags.filter((x) => x !== t)
                      : [...tags, t],
                  )
                }
              />
              {t}
            </label>
          ))}
          <label>
            Exclude ingredients
            <input
              placeholder="Soy, egg, sesame"
              value={exclude}
              onChange={(e) => omit(e.target.value)}
            />
          </label>
          <p>
            Separate ingredients with commas. Filtering cannot guarantee
            allergen safety. Please discuss allergies with the team.
          </p>
        </div>
      )}
      {!!active && (
        <p aria-live="polite">
          {valid.length} matches across all categories ·{" "}
          <button
            className="under"
            onClick={() => {
              update([]);
              omit("");
            }}
          >
            Clear filters
          </button>
        </p>
      )}
      <div className="cats">
        {categories.map((c, i) => (
          <button
            key={c}
            aria-pressed={cat === i}
            onClick={() => {
              set(i);
              select("");
            }}
          >
            {c}
            {active ? " (" + valid.filter((d) => d.c === i).length + ")" : ""}
          </button>
        ))}
      </div>
      <div className="split">
        <figure>
          <Photo
            key={featured?.img ?? "clay"}
            id={featured?.img ?? "clay"}
            alt={featured?.name ?? "Stoneware on the kitchen shelf"}
          />
          {featured && (
            <figcaption>
              <span>{featured.name}</span>
              <i /> {String(group.indexOf(featured) + 1).padStart(
                2,
                "0",
              )} / {String(group.length).padStart(2, "0")}
            </figcaption>
          )}
        </figure>
        <div>
          <div className="label">
            {categories[cat]} ·{" "}
            {cat === 2 ? "per piece" : cat === 6 ? "per pot" : "USD"}
          </div>
          {!group.length && (
            <p>
              No matching dishes here. Try another category or clear your
              filters.
            </p>
          )}
          {group.map((d) => (
            <div className="dish" key={d.name}>
              <button
                aria-expanded={chosen === d}
                onClick={(event) => {
                  const row = event.currentTarget;
                  const top = row.getBoundingClientRect().top;
                  flushSync(() => select(chosen === d ? "" : d.name));
                  if (
                    chosen &&
                    chosen !== d &&
                    window.matchMedia("(max-width:700px)").matches
                  ) {
                    const next = row.getBoundingClientRect().top;
                    if (next < top || next > window.innerHeight - 240)
                      window.scrollBy({
                        top:
                          next -
                          Math.max(12, Math.min(top, window.innerHeight * 0.2)),
                        behavior: "instant",
                      });
                  }
                }}
              >
                <span>
                  {d.name}
                  <small>{d.desc}</small>
                </span>
                <span>${d.price}</span>
                <span className="sign" aria-hidden="true">
                  {chosen === d ? "−" : "+"}
                </span>
              </button>
              {chosen === d && (
                <div className="detail">
                  {d.tags.length > 0 && <strong>{d.tags.join(" · ")}</strong>}
                  <p>
                    <b>Ingredients</b> — {d.ingredients}
                  </p>
                  <Photo id={d.img} alt={d.name} />
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
function Omakase({ book }: { book: Book }) {
  const [extended, set] = useState(0),
    [step, go] = useState(0);
  return (
    <section id="omakase" className="pad dark">
      <div className="split">
        <div>
          <div className="label">The chef’s counter</div>
          <h2>Leave it to the chef.</h2>
          <p>
            Eight places at a single cedar counter. Watch each cut take shape as
            the chef moves from cool, delicate bites to the warmth of the
            charcoal grill.
          </p>
          {menus.map((m, i) => (
            <button
              key={i}
              className="plan between"
              aria-pressed={extended === i}
              onClick={() => set(i)}
            >
              <span>
                {m.name} omakase
                <small>
                  {m.count} courses · Approx. {m.minutes} minutes
                </small>
              </span>
              <span>
                ${m.price}
                <small>per guest</small>
              </span>
            </button>
          ))}
          <button className="solid" onClick={() => book(extended)}>
            Reserve the counter <Arrow angle={-45} />
          </button>
        </div>
        <Photo id="counter" alt="Cedar chef’s counter" />
      </div>
      <div className="split sample">
        <Photo key={step} id={courses[step][3]} alt={courses[step][1]} />
        <div>
          <h3>{menus[extended].name} sample menu</h3>
          <p>Illustrative only. Courses change with the market.</p>
          {courses.map(([name, dish, extra], i) => (
            <button
              className="course"
              aria-pressed={step === i}
              key={name}
              onClick={() => go(i)}
            >
              0{i + 1}　{name}
              {step === i && (
                <small>
                  {dish}
                  {extended && extra ? " · " + extra : ""}
                </small>
              )}
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}
function Seasons() {
  const [i, set] = useState(3);
  return (
    <section
      className="pad split seasons"
      style={{ backgroundColor: seasons[i][4] }}
    >
      <div>
        <div className="label">The seasons</div>
        <h2>{seasons[i][0]}</h2>
        <div className="cats">
          {seasons.map(([name], j) => (
            <button key={name} aria-pressed={i === j} onClick={() => set(j)}>
              {name}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <h3>{seasons[i][2]}</h3>
          <p>{seasons[i][3]}</p>
        </div>
      </div>
      <figure>
        {seasons.map(([name, id], j) => (
          <img
            loading="lazy"
            key={name}
            className={i === j ? "active" : ""}
            src={asset(id + ".webp")}
            alt=""
          />
        ))}
      </figure>
    </section>
  );
}
const address = "24 Cedar Walk, San Francisco, CA";
const contact = <a href="mailto:hello@sumi.example">hello@sumi.example</a>;
function Visit({ book }: { book: Book }) {
  return (
    <>
      <section id="visit" className="pad split">
        <div>
          <div className="label">San Francisco</div>
          <h2>Visit SUMI</h2>
          <p>
            {address}
            <br />
            {hours}
            <br />
            {contact}
          </p>
          <button className="solid" onClick={() => book()}>
            Reserve a table <Arrow angle={-45} />
          </button>
          {[
            [
              "When can I book?",
              "Reservations open 60 days ahead for dinner at 5:30 or 8 PM Pacific. Full seatings offer a simulated waitlist.",
            ],
            [
              "What should I wear?",
              "Smart casual is welcome. Please avoid strong fragrances at the counter.",
            ],
            [
              "Is the restaurant accessible?",
              "The entrance is step-free, with an accessible restroom and wheelchair seating in the dining room. The fixed counter has high stools.",
            ],
            [
              "Can you accommodate allergies?",
              "Our kitchen handles fish, shellfish, wheat, soy and sesame. We cannot guarantee an allergen-free meal. The counter menu includes raw seafood.",
            ],
          ].map(([q, a]) => (
            <details key={q}>
              <summary>{q}</summary>
              <p>{a}</p>
            </details>
          ))}
        </div>
        <figure className="street">
          <Photo
            id="cedar-walk"
            alt="Ink and wash illustration of SUMI on a hillside street overlooking the Bay Bridge"
          />
        </figure>
      </section>
      <footer className="dark">
        <div className="between">
          <div className="word">SUMI{seal}</div>
          <p>
            {contact}
            <br />
            {hours}
          </p>
          <div>
            {["Home", "Menu", "Omakase", "Visit"].map((n) => (
              <a key={n} href={"#" + n.toLowerCase()}>
                {n}
              </a>
            ))}
          </div>
        </div>
        <small>
          SUMI is a fictional restaurant created for a portfolio. All bookings,
          addresses and contact details are illustrative.
        </small>
      </footer>
    </>
  );
}
function App() {
  const [booking, open] = useState<number | null>(null);
  const book: Book = (i = -1) => open(i);
  return (
    <MotionConfig reducedMotion="user">
      <a className="skip" href="#menu">
        Skip to menu
      </a>
      <main>
        <Hero book={book} />
        <section id="philosophy" className="pad split">
          <Photo id="chef" alt="Chef slicing tuna" />
          <div>
            <div className="label">Philosophy</div>
            <h2>
              Few ingredients.
              <br />
              <em>Nothing unnecessary.</em>
            </h2>
            <p>
              We start with what arrived this morning. A cut of fish might need
              only a touch of vinegar in the rice. A spear of asparagus, a few
              seconds over charcoal.
            </p>
            <Photo id="winter" alt="Fresh yellowtail and yuzu" />
          </div>
        </section>
        <Menu />
        <Omakase book={book} />
        <Seasons />
        <section className="pad split story">
          <Photo id="hands" alt="Hands gently forming rice" />
          <div>
            <div className="label">Chef & restaurant</div>
            <h2>At the counter</h2>
            <p>
              Before service, chef Ren Mori tastes the rice as it cools,
              adjusting the vinegar to suit the day’s fish. At dinner he shapes
              each piece to order, loose enough to come apart in a single bite.
            </p>
            <p>
              Beyond the eight counter seats, the dining room welcomes 24
              guests. Here, plates arrive to share, a little at a time.
            </p>
          </div>
          <div className="pair">
            <Photo id="clay" alt="Handmade stoneware" />
            <Photo id="room" alt="Warm cedar dining room" />
          </div>
        </section>
      </main>
      <Visit book={book} />
      {booking !== null && (
        <Booking initial={booking} close={() => open(null)} />
      )}
    </MotionConfig>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
