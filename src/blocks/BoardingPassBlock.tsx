"use client";
import { useState } from "react";
import { Ticket } from "../index";
import styles from "./BoardingPassBlock.module.css";

// Boarding pass: the whole ticket, then the actions. Each time shows in the zone of its airport (Porto
// Claro is UTC-3, Vale Norte UTC-4), and the code is what the gate reads. "Add to wallet" is the app's
// own button: the app saves the pass in the phone's wallet. Airline, cities and passenger are made up.
const logo = (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M2 16l20-8-6 12-3-5-5 3z" />
  </svg>
);

export function BoardingPassBlock() {
  const [added, setAdded] = useState(false);
  const [notice, setNotice] = useState("");

  const addToWallet = () => {
    setAdded(true);
    setNotice("The boarding pass is in your wallet. It opens without internet.");
  };
  const share = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: "Flight VL 482", text: "Flight VL 482, Porto Claro to Vale Norte, March 14, seat 14C" });
      } catch {
        // The person closed the share sheet: nothing to say.
      }
      return;
    }
    setNotice("Sharing opens the system sheet in your app.");
  };

  return (
    <div className={styles.page}>
      <header className={styles.header}>
        <h1 className={styles.title}>Boarding pass</h1>
        <p className={styles.lead}>Show the code at the gate. Boarding closes 20 minutes before departure.</p>
      </header>
      <Ticket
        variant="full"
        header={{ name: "Vela Airways", logo }}
        title="Flight VL 482 · Sunday, March 14"
        from={{ code: "PCL", city: "Porto Claro", timeZone: "America/Sao_Paulo" }}
        to={{ code: "VNT", city: "Vale Norte", timeZone: "America/Manaus" }}
        times={[
          { label: "Boarding", scheduled: "2027-03-14T07:20:00-03:00" },
          { label: "Departure", scheduled: "2027-03-14T08:00:00-03:00" },
          { label: "Arrival", scheduled: "2027-03-14T11:30:00-03:00", place: "to" },
        ]}
        fields={[
          { label: "Passenger", value: "Lia Moreno" },
          { label: "Terminal", value: "2" },
          { label: "Gate", value: "12", emphasis: true },
          { label: "Seat", value: "14C", emphasis: true },
          { label: "Group", value: "3" },
          { label: "Booking", value: "QX7P2M" },
        ]}
        badges={[{ label: "Wheelchair at the gate", assistance: true }, { label: "Economy" }]}
        code={{ type: "qr", value: "M1MORENO/LIA QX7P2M PCLVNTVL 0482 073Y014C0003", alternateText: "QX7P2M", label: "Boarding pass code" }}
        status="onTime"
        actions={[
          { label: added ? "Added to wallet" : "Add to wallet", onClick: added ? undefined : addToWallet },
          { label: "Share", onClick: share },
        ]}
      />
      <p className={styles.notice} role="status">{notice}</p>
    </div>
  );
}
