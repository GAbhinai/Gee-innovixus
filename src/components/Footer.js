import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

const columns = {
  Explore: {Projects:"projects", Research:"research", Services:"services", "Learning Hub":"learning-hub"},
  Company: {"About us":"about", Gallery:"gallery", Contact:"contact", "Admin sign in":"auth/signin"},
  Support: {"Help center":"help", FAQ:"faq", Refunds:"refund", Privacy:"privacy", Terms:"terms", Cookies:"cookies"}
};

export default function Footer() {
  return <footer className="studio-footer">
    <div className="frame">
      <div>
        <Link href="/" className="wordmark">Gee Innovixus</Link>
        <p>18-78/A, Flat 304, Kamala Nivas<br/>Saroornagar, Dilsukhnagar<br/>Hyderabad, India 500060</p>
        <a href="mailto:info@geeinnovixus.com">info@geeinnovixus.com <ArrowUpRight size={15}/></a>
      </div>
      {Object.entries(columns).map(([label,links])=><div key={label}>
        <h2>{label}</h2>
        {Object.entries(links).map(([name,path])=><Link key={path} href={"/"+path}>{name}</Link>)}
      </div>)}
      <small>© {new Date().getFullYear()} Gee Innovixus. All rights reserved.</small>
    </div>
  </footer>;
}
