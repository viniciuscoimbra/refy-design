"use client";
import { useState } from "react";
import { Avatar, Badge, Button, Callout, Card, KeyValueList, useCurrency, useLocale } from "../index";
import { photos } from "./photos";
import styles from "./RideTrackingBlock.module.css";

// The driver is on the way: the car on the map, who is coming and in what car, the code to say at
// pickup, quick messages and the trip. Driver, car, plate, places and price are invented; in the app
// the position and the minutes come from the ride service and move on their own.
type Stage = "coming" | "cancelling" | "cancelled";
const PICKUP = "120 Acacia Street";
const DESTINATION = "410 Linden Avenue";
const PRICE = 18.9;
const MINUTES = 4;
const CODE = "4821";
const replies = ["I'm on my way", "I'm at the main entrance", "I'll be there in 2 minutes"];

function MapDrawing({ narrow }: { narrow?: boolean }) {
  // The same streets as the search: the car comes along the street at y = 240 and turns at x = 300.
  const route = "M660 240H300V330";
  return (
    // A phone shows only the stretch between the car and the pickup, so the car and the minutes read.
    <svg className={`${styles.map} ${narrow ? styles.narrow : styles.wide}`} viewBox={narrow ? "250 120 460 354" : "0 0 800 600"} preserveAspectRatio="xMidYMid slice" role="img" aria-label={`Map: the car is ${MINUTES} minutes from the pickup at ${PICKUP}`}>
      <rect width="800" height="600" className={styles.ground} />
      <path className={styles.blocks} d="M20 20h150v90H20zM200 20h170v70H200zM420 20h110v80H420zM600 20h180v40H600zM20 140h120v100H20zM220 120h160v110H220zM420 130h100v70H420zM600 90h180v100H600zM20 270h120v80H20zM340 250h90v50H340zM520 270h120v70H520zM680 270h100v70H680zM20 380h90v100H20zM160 380h100v90H160zM360 370h130v70H360zM520 370h100v40H520zM360 470h130v110H360z" />
      <path className={styles.park} d="M150 250c60-10 120 0 140 40s-20 60-70 60-100-10-90-50 0-44 20-50Z" />
      <path className={styles.water} d="M520 440c80-20 160 10 280-10v170H500c-10-60-30-140 20-160Z" />
      {[110, 240, 360, 455].map((y) => <path key={`h${y}`} className={styles.street} d={`M-10 ${y}H810`} />)}
      {[185, 300, 400, 560, 660].map((x) => <path key={`v${x}`} className={styles.street} d={`M${x} -10V610`} />)}
      <path className={styles.avenue} d="M-10 560C200 520 360 330 810 300" />
      <text className={styles.streetName} x="300" y="175" textAnchor="middle" dominantBaseline="central" transform="rotate(-90 300 175)">Acacia Street</text>
      <text className={styles.streetName} x="480" y="360" textAnchor="middle" dominantBaseline="central">Maple Avenue</text>
      <text className={styles.streetName} x="90" y="455" textAnchor="middle" dominantBaseline="central">Pier Street</text>
      <path className={styles.routeHalo} d={route} />
      <path className={styles.route} d={route} />
      <circle className={styles.pickupHalo} cx="300" cy="330" r="26" />
      <circle className={styles.pickup} cx="300" cy="330" r="10" />
      {/* The car, seen from above and heading west along the street. */}
      <g className={styles.car} transform="translate(660 240)">
        <rect x="-17" y="-10" width="34" height="20" rx="6" />
        <rect className={styles.glass} x="-9" y="-7" width="8" height="14" rx="2" />
      </g>
      <g className={styles.bubble} transform="translate(300 330)">
        <rect x="-38" y="-58" width="76" height="30" rx="15" />
        <text x="0" y="-38" textAnchor="middle">{`${MINUTES} min`}</text>
      </g>
    </svg>
  );
}

export function RideTrackingBlock() {
  const locale = useLocale();
  const currency = useCurrency();
  const money = new Intl.NumberFormat(locale, { style: "currency", currency });
  const [stage, setStage] = useState<Stage>("coming");
  const [sent, setSent] = useState("");

  if (stage === "cancelled") {
    return (
      <div className={styles.page}>
        <div className={styles.panel}>
          <header className={styles.header}>
            <Badge tone="neutral">Cancelled</Badge>
            <h1 className={styles.title}>Ride cancelled</h1>
            <p className={styles.muted}>No fee: you cancelled before Marta reached the pickup.</p>
          </header>
          <KeyValueList
            items={[
              { id: "from", label: "Pickup", value: PICKUP },
              { id: "to", label: "Destination", value: DESTINATION },
              { id: "fee", label: "Charged", value: money.format(0) },
            ]}
          />
          <Button block variant="primary" onClick={() => setStage("coming")}>
            Request this ride again
          </Button>
        </div>
        <div className={styles.mapArea}>
          <MapDrawing />
          <MapDrawing narrow />
        </div>
      </div>
    );
  }

  return (
    <div className={styles.page}>
      <div className={styles.panel}>
        <header className={styles.header}>
          <Badge tone="info" dot>
            On the way
          </Badge>
          <h1 className={styles.title}>{`Marta arrives in ${MINUTES} min`}</h1>
          <p className={styles.muted}>{`Pickup at ${PICKUP}, main entrance`}</p>
        </header>

        <Card padding="md" className={styles.driver}>
          <div className={styles.who}>
            <Avatar size="lg" src={photos.personAna} alt="" initials="MS" />
            <div className={styles.whoText}>
              <p className={styles.name}>Marta Silveira</p>
              <p className={styles.muted}>{`★ ${new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).format(4.9)}`}</p>
            </div>
            <div className={styles.car}>
              <span className={styles.plate}>RFY 2C35</span>
              <span className={styles.muted}>Gray hatchback</span>
            </div>
          </div>
          <div className={styles.code}>
            <div>
              <p className={styles.codeLabel}>Your code</p>
              <p className={styles.muted}>Say it to Marta before you get in.</p>
            </div>
            <span className={styles.digits} aria-label={`Code ${CODE.split("").join(" ")}`}>
              {CODE.split("").map((digit, index) => (
                <span key={index} aria-hidden="true">
                  {digit}
                </span>
              ))}
            </span>
          </div>
        </Card>

        <section className={styles.replies} aria-labelledby="ride-replies">
          <h2 id="ride-replies" className={styles.sectionTitle}>
            Message Marta
          </h2>
          <div className={styles.replyRow}>
            {replies.map((reply) => (
              <Button key={reply} size="sm" variant="secondary" onClick={() => setSent(reply)}>
                {reply}
              </Button>
            ))}
          </div>
          <p className={styles.notice} role="status">
            {sent ? `Sent to Marta: “${sent}”` : ""}
          </p>
        </section>

        <KeyValueList
          title="Trip"
          items={[
            { id: "from", label: "Pickup", value: PICKUP },
            { id: "to", label: "Destination", value: DESTINATION },
            { id: "ride", label: "Ride", value: `Economy · ${money.format(PRICE)}` },
            { id: "pay", label: "Payment", value: "Card ending in 4242" },
          ]}
        />

        {stage === "cancelling" ? (
          <Callout
            tone="warn"
            title="Cancel this ride?"
            action={
              <div className={styles.confirm}>
                <Button size="sm" variant="secondary" onClick={() => setStage("coming")}>
                  Keep the ride
                </Button>
                <Button size="sm" variant="danger" onClick={() => setStage("cancelled")}>
                  Cancel ride
                </Button>
              </div>
            }
          >
            Free until Marta reaches the pickup. After that, the fee is {money.format(5)}.
          </Callout>
        ) : (
          <Button block variant="ghost" onClick={() => setStage("cancelling")}>
            Cancel ride
          </Button>
        )}
      </div>

      <div className={styles.mapArea}>
        <MapDrawing />
        <MapDrawing narrow />
      </div>
    </div>
  );
}
