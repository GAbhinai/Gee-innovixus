"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowLeft, ArrowRight, ArrowUpRight, Boxes, Microscope, GraduationCap, DraftingCompass } from "lucide-react";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";

const studies = ["Trefoil knot", "Infinity loop", "Five-fold wave"];
const paths = [
  [Boxes, "Engineering projects", "Browse working examples in AI, IoT, web development and more.", "/projects"],
  [Microscope, "Research & development", "Get guidance on your research question, methods and manuscript.", "/research"],
  [DraftingCompass, "Technical services", "Plan a prototype, review a design or prepare a patent application.", "/services"],
  [GraduationCap, "Learning Hub", "Build practical skills through guided courses and workshops.", "/learning-hub"]
];

function Sculpture() {
  const [index, select] = useState(0);
  return <figure className="sculpture">
    <div className="drawing">
      <Image key={index} src={`/form-${index}.webp`} width={1150} height={1150} unoptimized
        loading="eager" alt={`Orange ribbed sculpture, ${studies[index]}`}/>
    </div>
    <figcaption>
      <span aria-live="polite">Fig. 0{index+1} &nbsp; / &nbsp; {studies[index]}</span>
      <button aria-label="Previous form" onClick={()=>select((index+2)%3)}><ArrowLeft size={17}/></button>
      <button aria-label="Next form" onClick={()=>select((index+1)%3)}><ArrowRight size={17}/></button>
    </figcaption>
  </figure>;
}

function Highlights() {
  const [services, setServices] = useState([]);
  const [reviews, setReviews] = useState([]);
  useEffect(()=>{
    const controller = new AbortController();
    for (const [key,set] of [["services",setServices],["testimonials",setReviews]]) {
      fetch("/api/"+key+"?limit=3",{signal:controller.signal,cache:"no-store"})
        .then(res=>res.ok ? res.json() : null)
        .then(data=>{ if(!data?.sample && Array.isArray(data?.[key])) set(data[key]); })
        .catch(error=>{ if(!controller.signal.aborted) console.warn(error); });
    }
    return ()=>controller.abort();
  },[]);
  return <>
    {!!services.length && <section className="frame feature-list">
      <h2>Featured services</h2>
      {services.map(s=><Link key={s._id} href={"/services?category="+encodeURIComponent(s.category)}>
        {s.name}<ArrowUpRight/></Link>)}
    </section>}
    {!!reviews.length && <section className="frame" id="testimonials">
      <h2>Client experiences</h2>
      <div className="quotes">{reviews.map(r=><blockquote key={r._id}>
        “{r.review}”<cite>{r.clientName}</cite></blockquote>)}</div>
    </section>}
  </>;
}

export default function HomePage() {
  return <>
    <Navigation/>
    <main className="studio">
      <section className="frame opening">
        <div className="intro">
          <div className="kicker">Engineering & research studio</div>
          <h1>Build your<br/>next <em>big idea.</em></h1>
          <p>From your first prototype to a published paper, get hands-on guidance for engineering projects, academic research and technical training.</p>
          <div className="actions">
            <Link className="studio-button" href="/projects">Explore projects <ArrowRight size={18}/></Link>
            <Link className="studio-button outline-link" href="/services">Our services <ArrowUpRight size={18}/></Link>
          </div>
        </div>
        <Sculpture/>
      </section>
      <section className="pathways">
        <div className="frame">
          <div className="kicker">What we do</div>
          <h2>How we can help</h2>
          <div className="path-grid">
            {paths.map(([Icon,title,copy,href])=><Link key={href} href={href}>
              <ArrowUpRight size={21}/><Icon size={34} strokeWidth={1.65}/>
              <h3>{title}</h3><p>{copy}</p>
            </Link>)}
          </div>
        </div>
      </section>
      <Highlights/>
      <section className="frame closing"><h2>Have a project in mind?</h2>
        <Link className="studio-button" href="/contact">Discuss your idea <ArrowUpRight size={18}/></Link>
      </section>
    </main>
    <Footer/>
  </>;
}
