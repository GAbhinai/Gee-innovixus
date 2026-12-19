"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useSession, signOut } from "next-auth/react";
import { ArrowUpRight, Menu, X } from "lucide-react";

const routes = [
  ["/", "Home"], ["/projects", "Projects"], ["/research", "Research"],
  ["/services", "Services"], ["/learning-hub", "Learning Hub"], ["/gallery", "Gallery"],
  ["/internship", "Internship Form"]
];

export default function Navigation() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { data } = useSession();
  return (
    <nav className="studio-nav" aria-label="Main" onKeyDown={e => {
      if (e.key === "Escape") setOpen(false);
    }}>
      <div className="frame">
        <Link className="wordmark" href="/">
          <svg viewBox="0 0 40 40" width="39" height="39" aria-hidden="true">
            <path fill="#fa531b" d="M0 20 11 2h20l5 8H16l-6 10 6 10h11l3-5H18l-5-8h27v8L31 38H11Z"/>
          </svg>
          Gee Innovixus
        </Link>
        <div className="studio-links" id="site-links" data-open={open}>
          {routes.map(([href,label]) => (
            <Link key={href} href={href} onClick={()=>setOpen(false)}
              aria-current={path===href || path.startsWith(href+"/") ? "page":undefined}>
              {label}
            </Link>
          ))}
          {data?.user?.role==="admin" && <Link href="/admin">Dashboard</Link>}
          {data && <button onClick={()=>signOut()}>Sign out</button>}
        </div>
        <Link href="/contact" className="studio-button">Get in touch <ArrowUpRight size={17}/></Link>
        <button className="menu-toggle" aria-controls="site-links" aria-expanded={open}
          aria-label="Toggle navigation" onClick={()=>setOpen(!open)}>{open?<X/>:<Menu/>}</button>
      </div>
    </nav>
  );
}
