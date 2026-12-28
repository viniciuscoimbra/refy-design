"use client";
import { useEffect, useRef, useState } from "react";
import { Avatar, Badge, Button, Callout, Card, Chip, ChipGroup, Combobox, EmptyState, KeyValueList, Segmented, useCurrency, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./DoctorSearchBlock.module.css";

// Find a doctor as in health plan and clinic apps: the specialty, filters for the plan, video visits
// and this week, each doctor with the rating, where they see patients and the next free times, and
// the chosen time beside the list (or as the next screen on a phone) with what the visit costs.
// Made-up data; a real app loads the doctors and their calendars from the clinic.

interface Doctor {
  id: string;
  name: string;
  specialty: string;
  years: number;
  photo?: string;
  initials: string;
  rating: number;
  reviews: number;
  place: string;
  address: string;
  km: number;
  /** Takes the person's health plan; without it the visit is paid at this price. */
  plan: boolean;
  price: number;
  inPerson: boolean;
  video: boolean;
  /** ISO date and time of the free slots, earliest first. */
  slots: string[];
}

const PLAN = "Bosque Health";
// The screen is frozen on Monday, December 28; "this week" ends on Sunday, January 3.
const WEEK_ENDS = "2027-01-04";

const SPECIALTIES = [
  { value: "general", label: "General practice" },
  { value: "cardiology", label: "Cardiology" },
  { value: "dermatology", label: "Dermatology" },
  { value: "pediatrics", label: "Pediatrics" },
];

const DOCTORS: Doctor[] = [
  { id: "clara", name: "Dr. Clara Mendes", specialty: "general", years: 12, photo: photos.personClara, initials: "CM", rating: 4.9, reviews: 212, place: "Bosque Clinic", address: "410 Linden Avenue", km: 1.2, plan: true, price: 0, inPerson: true, video: true, slots: ["2026-12-29T09:00", "2026-12-29T10:30", "2026-12-30T14:00", "2026-12-30T16:30"] },
  { id: "rafael", name: "Dr. Rafael Souza", specialty: "general", years: 5, initials: "RS", rating: 4.6, reviews: 41, place: "Video only", address: "", km: 0, plan: true, price: 0, inPerson: false, video: true, slots: ["2026-12-28T17:00", "2026-12-28T17:30", "2026-12-29T08:00"] },
  { id: "bruno", name: "Dr. Bruno Lima", specialty: "general", years: 8, photo: photos.personBruno, initials: "BL", rating: 4.7, reviews: 98, place: "Harbor Health Center", address: "2 Harbor Square", km: 3.4, plan: true, price: 0, inPerson: true, video: false, slots: ["2026-12-29T11:00", "2026-12-31T08:30", "2026-12-31T09:15"] },
  { id: "helena", name: "Dr. Helena Prado", specialty: "general", years: 20, initials: "HP", rating: 4.8, reviews: 340, place: "Birch Medical Offices", address: "77 Birch Road", km: 2.1, plan: false, price: 250, inPerson: true, video: true, slots: ["2027-01-04T15:00", "2027-01-04T15:30"] },
  { id: "ana", name: "Dr. Ana Costa", specialty: "cardiology", years: 15, photo: photos.personAna, initials: "AC", rating: 4.9, reviews: 187, place: "Heart Institute", address: "300 Maple Avenue", km: 4.0, plan: true, price: 0, inPerson: true, video: false, slots: ["2026-12-30T08:00", "2027-01-05T10:00"] },
  { id: "marcos", name: "Dr. Marcos Reis", specialty: "cardiology", years: 9, initials: "MR", rating: 4.5, reviews: 63, place: "Bosque Clinic", address: "410 Linden Avenue", km: 1.2, plan: false, price: 320, inPerson: true, video: true, slots: ["2027-01-06T13:30"] },
  { id: "lia", name: "Dr. Lia Tanaka", specialty: "dermatology", years: 11, initials: "LT", rating: 4.8, reviews: 129, place: "Skin Care Center", address: "9 Pier Street", km: 2.8, plan: true, price: 0, inPerson: true, video: true, slots: ["2026-12-31T11:00", "2027-01-07T09:00"] },
];

const PIN = "M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Zm0-9a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z";
const CAMERA = "M3 7h12v10H3zM15 10l6-3v10l-6-3z";

export function DoctorSearchBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const km = new Intl.NumberFormat(locale, { maximumFractionDigits: 1 });
  const day = new Intl.DateTimeFormat(locale, { weekday: "short", day: "numeric", month: "short" });
  const time = new Intl.DateTimeFormat(locale, { hour: "numeric", minute: "2-digit" });
  const longDay = new Intl.DateTimeFormat(locale, { weekday: "long", day: "numeric", month: "long" });

  const [specialty, setSpecialty] = useState("general");
  const [filters, setFilters] = useState<string[]>([]);
  const [chosen, setChosen] = useState<{ doctor: string; slot: string } | null>(null);
  const [visit, setVisit] = useState<"inPerson" | "video">("inPerson");
  const [booked, setBooked] = useState(false);
  // The booking sits beside the list from 861 px; below that it is the next screen.
  const [wide, setWide] = useState(true);
  useEffect(() => {
    const query = window.matchMedia("(min-width: 861px)");
    const sync = () => setWide(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  // On a phone the booking replaces the list: bring its top into view, where the back button is.
  const pageRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (chosen && !wide) pageRef.current?.scrollIntoView({ block: "start" });
  }, [chosen, wide]);

  const results = DOCTORS.filter(
    (doctor) =>
      doctor.specialty === specialty &&
      (!filters.includes("plan") || doctor.plan) &&
      (!filters.includes("video") || doctor.video) &&
      (!filters.includes("week") || doctor.slots.some((slot) => slot < WEEK_ENDS)),
  );
  const doctor = chosen ? DOCTORS.find((item) => item.id === chosen.doctor) ?? null : null;
  const pick = (item: Doctor, slot: string) => {
    setChosen({ doctor: item.id, slot });
    setVisit(item.inPerson ? "inPerson" : "video");
    setBooked(false);
  };
  const slotLabel = (slot: string) => `${day.format(new Date(slot))}, ${time.format(new Date(slot))}`;

  return (
    <div ref={pageRef} className={styles.page} data-open={chosen && !wide ? "" : undefined}>
      <section className={styles.search} aria-label="Search">
        <h1 className={styles.title}>Find a doctor</h1>
        <Combobox
          label="Specialty"
          options={SPECIALTIES}
          value={specialty}
          onChange={(option) => {
            if (option) setSpecialty(option.value);
            setChosen(null);
          }}
        />
        <ChipGroup label="Filters" hideLabel mode="multiple" value={filters} onChange={(value) => setFilters(value as string[])}>
          <Chip value="plan">Takes {PLAN}</Chip>
          <Chip value="video">Video visit</Chip>
          <Chip value="week">This week</Chip>
        </ChipGroup>
        <p className={styles.count} role="status">
          {results.length === 1 ? "1 doctor" : `${results.length} doctors`}
        </p>

        {results.length === 0 ? (
          <EmptyState
            title="No doctor with these filters"
            message="Take out a filter to see more doctors."
            action={
              <Button variant="secondary" size="sm" onClick={() => setFilters([])}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <ul className={styles.results}>
            {results.map((item) => (
              <li key={item.id}>
                <Card padding="md" className={styles.doctor} data-selected={chosen?.doctor === item.id ? "" : undefined}>
                  <div className={styles.who}>
                    <Avatar src={item.photo} initials={item.initials} alt="" size="lg" tone="auto" seed={item.id} />
                    <div className={styles.whoText}>
                      <h2 className={styles.name}>{item.name}</h2>
                      <p className={styles.muted}>
                        {SPECIALTIES.find((option) => option.value === item.specialty)?.label} · {item.years} years
                      </p>
                      <p className={styles.rating}>
                        <span aria-hidden="true">★</span> {km.format(item.rating)}{" "}
                        <span className={styles.muted}>({item.reviews} reviews)</span>
                      </p>
                    </div>
                  </div>
                  <p className={styles.where}>
                    <svg viewBox="0 0 24 24" aria-hidden="true">
                      <path d={item.inPerson ? PIN : CAMERA} />
                    </svg>
                    {item.inPerson ? `${item.place} · ${item.address} · ${km.format(item.km)} km` : item.place}
                  </p>
                  <p className={styles.tags}>
                    {item.plan ? <Badge tone="success">Takes {PLAN}</Badge> : <Badge tone="neutral">{money.format(item.price)} per visit</Badge>}
                    {item.video && item.inPerson && <Badge tone="info">Also by video</Badge>}
                  </p>
                  <div className={styles.slots} role="group" aria-label={`Free times with ${item.name}`}>
                    {[...new Set(item.slots.map((slot) => slot.slice(0, 10)))].map((date) => (
                      <div key={date} className={styles.slotDay}>
                        <span className={styles.slotDate}>{day.format(new Date(`${date}T12:00`))}</span>
                        <span className={styles.times}>
                          {item.slots
                            .filter((slot) => slot.startsWith(date))
                            .map((slot) => (
                              <Chip
                                key={slot}
                                variant="selection"
                                selected={chosen?.doctor === item.id && chosen.slot === slot}
                                onClick={() => pick(item, slot)}
                                aria-label={slotLabel(slot)}
                              >
                                {time.format(new Date(slot))}
                              </Chip>
                            ))}
                        </span>
                      </div>
                    ))}
                  </div>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </section>

      <aside className={styles.booking} aria-label="Booking">
        {!doctor || !chosen ? (
          <div className={styles.placeholder}>
            <h2 className={styles.bookingTitle}>Pick a time</h2>
            <p className={styles.muted}>The times under each doctor are free now. Choose one to see the details before you book.</p>
          </div>
        ) : (
          <Card padding="lg" className={styles.panel}>
            {!wide && (
              <Button variant="ghost" size="sm" className={styles.back} onClick={() => setChosen(null)}>
                ‹ All doctors
              </Button>
            )}
            <div className={styles.who}>
              <Avatar src={doctor.photo} initials={doctor.initials} alt="" size="md" tone="auto" seed={doctor.id} />
              <div className={styles.whoText}>
                <h2 className={styles.bookingTitle}>{doctor.name}</h2>
                <p className={styles.muted}>{SPECIALTIES.find((option) => option.value === doctor.specialty)?.label}</p>
              </div>
            </div>
            {doctor.inPerson && doctor.video && !booked && (
              <Segmented
                label="Visit"
                block
                value={visit}
                onChange={(value) => setVisit(value as "inPerson" | "video")}
                options={[
                  { value: "inPerson", label: "In person" },
                  { value: "video", label: "Video" },
                ]}
              />
            )}
            <KeyValueList
              dividers
              items={[
                { label: "When", value: `${longDay.format(new Date(chosen.slot))}, ${time.format(new Date(chosen.slot))}` },
                { label: "Where", value: visit === "video" ? "Video call, link sent by email" : `${doctor.place}, ${doctor.address}` },
                { label: "Plan", value: doctor.plan ? PLAN : "Not covered" },
                { label: "You pay", value: money.format(doctor.plan ? 0 : doctor.price) },
              ]}
            />
            {booked ? (
              <Callout tone="success" title="Visit booked">
                We sent the details to your email. You can cancel for free until 24 hours before.
              </Callout>
            ) : (
              <Button variant="primary" block onClick={() => setBooked(true)}>
                Book this visit
              </Button>
            )}
            <p className={styles.muted}>
              {visit === "video" ? "Join from a quiet place with good light. The link opens 10 minutes before." : "Arrive 10 minutes early with your plan card and an ID."}
            </p>
          </Card>
        )}
      </aside>
    </div>
  );
}
