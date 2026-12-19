import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { ArrowUpRight } from "lucide-react";
import FormView from "./FormView";
import styles from "./internship.module.css";

export const metadata = { title: "Internship application | Gee Innovixus" };

export default function InternshipPage() {
  return (
    <>
      <Navigation />
      <main className={styles.page}>
        <div className={styles.content}>
          <header>
          <h1>Internship <span>application</span></h1>
          <a href="https://forms.gle/DGND3AULihQqekjV6" target="_blank" rel="noopener noreferrer">
            Open in Google Forms <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          </header>
          <FormView />
        </div>
      </main>
      <Footer />
    </>
  );
}
