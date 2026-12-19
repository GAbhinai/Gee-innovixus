"use client";

import { useState, useEffect, useRef } from "react";
import styles from "./internship.module.css";

export default function FormView() {
  const [overview, setOverview] = useState(false);
  const box = useRef(null);

  useEffect(() => {
    if (!overview) return;
    const container = box.current;
    const fit = () => {
      const available = window.innerHeight - container.getBoundingClientRect().top - window.scrollY - 12;
      const scale = Math.min(1, Math.max(100, available) / 2800, container.clientWidth / 740);
      container.style.setProperty("--scale", scale);
    };
    window.scrollTo(0, 0);
    fit();
    window.addEventListener("resize", fit);
    return () => window.removeEventListener("resize", fit);
  }, [overview]);

  return (
    <>
      <button className={styles.toggle} onClick={() => setOverview(!overview)}>
        {overview ? "Return to form" : "Fit to screen"}
      </button>
      <div ref={box} className={overview ? styles.overview : styles.reader}>
        <iframe
          title="Gee Innovixus internship application form"
          src="https://docs.google.com/forms/d/e/1FAIpQLSdWY8RlL95ySAvJDZjI8vXZyyIlZMLm2fwOlFPnue7UZazkTQ/viewform?embedded=true"
        />
      </div>
    </>
  );
}
