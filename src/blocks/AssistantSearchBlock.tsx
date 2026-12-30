"use client";
import { useEffect, useRef, useState } from "react";
import { Badge, Chip, IconButton, IntentComposer, Item, Message, MessageScroller, PropertyCard, useCurrency, useLocale } from "../index";
import type { IntentFilterGroup } from "../index";
import { photos } from "./photos";
import styles from "./AssistantSearchBlock.module.css";

type Home = { id: string; title: string; area: string; rent: number; rooms: number; size: string; pet: boolean; furnished: boolean; metro: boolean; photo: string; alt: string };
type Criteria = { rooms?: number; max?: number; pet?: boolean; furnished?: boolean; metro?: boolean };
type Key = keyof Criteria;
type Turn = { id: string; mine: boolean; time: string; text: string };

const homes: Home[] = [
  { id: "pinheiros", title: "Balcony with plants", area: "Pinheiros", rent: 3400, rooms: 2, size: "68 m²", pet: true, furnished: false, metro: true, photo: photos.homeBalcony, alt: "Building with balconies full of plants" },
  { id: "vila-madalena", title: "Furnished studio", area: "Vila Madalena", rent: 2300, rooms: 1, size: "36 m²", pet: false, furnished: true, metro: true, photo: photos.homeStudio, alt: "Bright studio with sofa and rug" },
  { id: "perdizes", title: "Back-facing, no noise", area: "Perdizes", rent: 3100, rooms: 2, size: "72 m²", pet: true, furnished: false, metro: false, photo: photos.homeQuiet, alt: "Living room with a window onto trees" },
  { id: "jardins", title: "Penthouse with terrace", area: "Jardins", rent: 6200, rooms: 3, size: "120 m²", pet: true, furnished: true, metro: true, photo: photos.homePenthouse, alt: "Penthouse terrace with a view" },
];

const filters: IntentFilterGroup[] = [
  { id: "deal", label: "I want to", mode: "single", options: [{ value: "rent", label: "Rent" }, { value: "buy", label: "Buy", disabled: true }] },
];

type Money = (value: number) => string;

// Local, deterministic reading of the request; in a real app this function calls your model.
// It understands English, Portuguese and Spanish, the languages the refy site renders this template in.
const numbers: Record<string, number> = { one: 1, two: 2, three: 3, um: 1, uma: 1, dois: 2, duas: 2, "três": 3, tres: 3, uno: 1, una: 1, dos: 2 };
// "Does not need to be near the subway" drops the criterion: before, any mention of the subway turned it on.
const negation = "(?:no need|doesn'?t need|don'?t need|does not need|not|without|não precisa|nao precisa|não quero|sem|no hace falta|no necesito|sin)";
const negated = (lower: string, keyword: string) => {
  const hit = lower.match(new RegExp(`${negation}\\b([^.;,!?]{0,24}?)(?:${keyword})`));
  // "No noise and near the subway" keeps the subway: the "no" belongs to another part of the sentence.
  return Boolean(hit) && !/\s(?:and|e|y)\s/.test(` ${hit![1]} `);
};
// "3.500,00" in Portuguese and "3,500.00" in English are both 3500: a trailing ",00" or ".00" is cents,
// not thousands. Before, "R$ 3.500,00" became a cap of 350,000.
function amount(raw: string, thousands: boolean) {
  if (thousands) return Number(raw.replace(",", ".")) * 1000;
  return Number(raw.replace(/[.,]\d{1,2}$/, "").replace(/[.,]/g, ""));
}
function read(text: string, previous: Criteria): Criteria {
  const next = { ...previous };
  const lower = text.toLowerCase();
  const rooms = lower.match(/(\d|one|two|three|um|uma|dois|duas|três|tres|uno|una|dos)\s+(?:bedrooms?|rooms?|quartos?|dormitorios?|habitaciones?)/);
  if (rooms) next.rooms = numbers[rooms[1]] ?? Number(rooms[1]);
  const max = lower.match(/(?:up to|max(?:imum)?|até|ate|máximo|maximo|hasta)\s*(?:r\$)?\s*(\d[\d.,]*)\s*(k|mil)?/);
  if (max) next.max = amount(max[1], Boolean(max[2]));
  const pets = "pets?|dog|cat|cachorr|gat|perr|mascota";
  if (new RegExp(pets).test(lower)) next.pet = negated(lower, pets) || /não tenho pet|no tengo mascota/.test(lower) ? undefined : true;
  const furniture = "furnish|mobiliad|mobília|mobilia|amueblad|muebles";
  if (new RegExp(furniture).test(lower)) next.furnished = negated(lower, furniture) || /unfurnish/.test(lower) ? undefined : true;
  const subway = "subway|metro|metrô";
  if (new RegExp(subway).test(lower)) next.metro = negated(lower, subway) ? undefined : true;
  return next;
}

const matches = (home: Home, c: Criteria) =>
  (!c.rooms || home.rooms >= c.rooms) && (!c.max || home.rent <= c.max) && (!c.pet || home.pet) && (!c.furnished || home.furnished) && (!c.metro || home.metro);

function chips(c: Criteria, brl: Money): { key: Key; label: string }[] {
  const all: [Key, string | false | undefined | 0][] = [
    ["rooms", c.rooms && `${c.rooms}+ bedroom${c.rooms > 1 ? "s" : ""}`],
    ["max", c.max && `Up to ${brl(c.max)}`],
    ["pet", c.pet && "Pets allowed"],
    ["furnished", c.furnished && "Furnished"],
    ["metro", c.metro && "Near the subway"],
  ];
  return all.filter((entry): entry is [Key, string] => Boolean(entry[1])).map(([key, label]) => ({ key, label }));
}

function answer(found: Home[], c: Criteria, brl: Money) {
  if (!chips(c, brl).length) return "Tell me what matters: bedrooms, max rent, pets, subway or furniture.";
  if (!found.length) return `No home with ${chips(c, brl).map((chip) => chip.label).join(", ").toLowerCase()}. Raise the cap or drop a criterion and I'll search again.`;
  const first = found[0];
  if (found.length === 1) return `Only one matches everything: ${first.title.toLowerCase()} in ${first.area}, for ${brl(first.rent)}.`;
  return `Found ${found.length} ${found.length === 1 ? "option" : "options"}. The cheapest is ${first.title.toLowerCase()} in ${first.area}, for ${brl(first.rent)}.`;
}

const start: Criteria = { rooms: 2, max: 3500, pet: true };
const historyIn = (brl: Money): Turn[] => [
  { id: "t1", mine: true, time: "09:12", text: "I'm looking for two bedrooms up to 3,500." },
  { id: "t2", mine: false, time: "09:12", text: `Found 2, one in Pinheiros and one in Perdizes. The cheaper one is in Perdizes, at ${brl(3100)}.` },
  { id: "t3", mine: true, time: "09:13", text: "I have a dog, so it needs to allow pets." },
  { id: "t4", mine: false, time: "09:13", text: "Both allow pets. The one in Perdizes faces the trees at the back and is one block from the square." },
];

export function AssistantSearchBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const brl: Money = (value) => new Intl.NumberFormat(locale, { style: "currency", currency, maximumFractionDigits: 0 }).format(value);
  const [turns, setTurns] = useState(() => historyIn(brl));
  const [criteria, setCriteria] = useState<Criteria>(start);
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [deal, setDeal] = useState<Record<string, string[]>>({ deal: ["rent"] });
  const [saved, setSaved] = useState<string[]>([]);
  const [notice, setNotice] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const chatRef = useRef<HTMLElement>(null);
  // Sending disables the button under the focus: the focus goes back to the request field.
  const backToField = () => window.requestAnimationFrame(() => chatRef.current?.querySelector<HTMLTextAreaElement>("textarea")?.focus());
  // Removing a chip is a turn of the conversation too: before, the list changed and the last answer
  // still said that nothing matched.
  const drop = (key: Key, label: string) => {
    const next = { ...criteria, [key]: undefined };
    const result = homes.filter((home) => matches(home, next)).sort((a, b) => a.rent - b.rent);
    setCriteria(next);
    setTurns((rows) => [...rows, { id: `r${rows.length}`, mine: false, time: rows[rows.length - 1]?.time ?? "09:13", text: `Without “${label.toLowerCase()}”. ${answer(result, next, brl)}` }]);
    setNotice(`Removed: ${label}.`);
    backToField();
  };
  const toggleSave = (home: Home) => {
    const on = !saved.includes(home.id);
    setSaved((list) => (on ? [...list, home.id] : list.filter((x) => x !== home.id)));
    setNotice(on ? `Saved to your list: ${home.title}.` : `Removed from your list: ${home.title}.`);
  };
  useEffect(() => () => clearTimeout(timer.current), []);
  const found = homes.filter((home) => matches(home, criteria)).sort((a, b) => a.rent - b.rent);

  const send = () => {
    const text = draft.trim();
    if (!text || busy) return;
    const next = read(text, criteria);
    const time = "09:" + String(12 + turns.length / 2).padStart(2, "0");
    setTurns((rows) => [...rows, { id: `u${rows.length}`, mine: true, time, text }]);
    setDraft("");
    setBusy(true);
    backToField();
    timer.current = setTimeout(() => {
      const result = homes.filter((home) => matches(home, next)).sort((a, b) => a.rent - b.rent);
      setCriteria(next);
      setTurns((rows) => [...rows, { id: `a${rows.length}`, mine: false, time, text: answer(result, next, brl) }]);
      setBusy(false);
    }, 900);
  };

  return (
    <div className={styles.page}>
      <section ref={chatRef} className={styles.chat} aria-label="Chat with the assistant">
        <header className={styles.head}>
          <h1>Home search assistant</h1>
          <p>Say what you are looking for in your own words. The homes found change with each answer.</p>
        </header>
        <div className={styles.thread}>
          <MessageScroller maxHeight={520} label="Chat">
            {turns.map((turn) => (
              <Message key={turn.id} author={turn.mine ? "You" : "Assistant"} initials={turn.mine ? "VC" : "AS"} time={turn.time} side={turn.mine ? "end" : "start"}>
                {turn.text}
              </Message>
            ))}
          </MessageScroller>
        </div>
        {/* On a phone the homes sit below the chat: a line above the field says what was found and leads there. */}
        <p className={styles.jump}>
          <span>{found.length ? `${found.length} ${found.length === 1 ? "home" : "homes"}, from ${brl(found[0].rent)}` : "No home yet"}</span>
          <a href="#assistant-results">See the homes</a>
        </p>
        <IntentComposer
          label="Your request"
          submitOnEnter
          placeholder="E.g.: near the subway, furnished, up to 3k"
          value={draft}
          onChange={setDraft}
          filters={filters}
          filterValues={deal}
          onFilterValuesChange={setDeal}
          examples={["Near the subway", "Furnished, up to 2,500", "Three bedrooms with a pet"]}
          state={busy ? "processing" : "idle"}
          submitLabel="Send request"
          showVoiceControl={false}
          onSubmit={send}
          processingContent={<span role="status">Searching homes…</span>}
        />
      </section>
      <aside id="assistant-results" className={styles.results} aria-label="Homes found">
        <div className={styles.understood}>
          <h2>Here is what I understood</h2>
          <div className={styles.chips}>
            <Badge tone="info">Rent</Badge>
            {chips(criteria, brl).map((chip) => (
              <Chip key={chip.key} removable aria-label={`Remove ${chip.label}`} onRemove={() => drop(chip.key, chip.label)}>
                {chip.label}
              </Chip>
            ))}
          </div>
        </div>
        <h2 className={styles.count}>
          {found.length} {found.length === 1 ? "home" : "homes"}
        </h2>
        <p className={styles.srOnly} role="status">{notice ? `${notice} ${found.length} ${found.length === 1 ? "home" : "homes"}.` : ""}</p>
        {found[0] && (
          <PropertyCard
            layout="grid"
            title={found[0].title}
            subtitle={`${found[0].area} · ${found[0].size}`}
            value={brl(found[0].rent)}
            valueSuffix="/mo"
            media={[{ src: found[0].photo, alt: found[0].alt }]}
            badges={[{ label: found.length > 1 ? "Cheapest" : "Matches everything", tone: "success" }]}
            facts={[
              { label: "Bedrooms", value: String(found[0].rooms) },
              { label: "Subway", value: found[0].metro ? "On foot" : "Bus" },
              { label: "Pet", value: found[0].pet ? "Allowed" : "No" },
            ]}
            actions={{
              actions: ["save"],
              activeAction: saved.includes(found[0].id) ? "save" : undefined,
              onAction: () => toggleSave(found[0]),
            }}
          />
        )}
        {found.length > 1 && (
          <ul className={styles.list}>
            {found.slice(1).map((home) => (
              <li key={home.id}>
                {/* The price goes under the details: beside them it sat over the text at 320 px. */}
                <Item
                  title={home.title}
                  description={
                    <>
                      {`${home.area} · ${home.rooms} bedroom${home.rooms > 1 ? "s" : ""} · ${home.size}`}
                      <strong className={styles.price}>{`${brl(home.rent)}/mo`}</strong>
                    </>
                  }
                  media={<img className={styles.thumb} src={home.photo} alt="" />}
                  actions={
                    <IconButton
                      variant="ghost"
                      aria-label={saved.includes(home.id) ? `Remove from your list: ${home.title}` : `Save: ${home.title}`}
                      aria-pressed={saved.includes(home.id)}
                      onClick={() => toggleSave(home)}
                      icon={
                        <svg viewBox="0 0 24 24" fill={saved.includes(home.id) ? "currentColor" : "none"} stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                          <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4-7 4V4a1 1 0 0 1 1-1Z" />
                        </svg>
                      }
                    />
                  }
                />
              </li>
            ))}
          </ul>
        )}
      </aside>
    </div>
  );
}
