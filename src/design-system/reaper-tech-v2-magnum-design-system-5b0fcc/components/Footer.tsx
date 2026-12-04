import { Instagram, Facebook } from "lucide-react";
import { Link } from "react-router-dom";
import ThiingsIcon from "./ThiingsIcon";
import { productLinks } from "./Header";

const Footer = () => {
  return (
    <footer className="glass border-x-0 border-b-0 mt-16 px-6 py-12">
      <div className="max-w-6xl mx-auto grid gap-10 md:grid-cols-4">
        <div className="space-y-3 md:col-span-2">
          <div className="flex items-center gap-2">
            <ThiingsIcon name="skull3D" size={28} />
            <span className="font-display font-bold tracking-widest">
              <span className="text-primary">REAPER</span> <span className="text-accent">TECH</span>
            </span>
          </div>
          <p className="text-sm text-muted-foreground max-w-sm">You reap what you sow. Tools, payments and Web3 identity from the other side.</p>
          <div className="flex gap-4 pt-2">
            <a href="#" aria-label="Instagram" className="text-muted-foreground hover:text-primary transition-colors"><Instagram className="w-5 h-5" /></a>
            <a href="#" aria-label="Facebook" className="text-muted-foreground hover:text-primary transition-colors"><Facebook className="w-5 h-5" /></a>
          </div>
        </div>
        <div>
          <h3 className="font-display text-xs tracking-widest text-accent mb-3">PRODUCTS</h3>
          <ul className="space-y-2 text-sm">
            {productLinks.map((p) => (
              <li key={p.to}><Link to={p.to} className="text-muted-foreground hover:text-primary">{p.label}</Link></li>
            ))}
            <li className="text-muted-foreground/60">AI Expert Studio — soon</li>
          </ul>
        </div>
        <div>
          <h3 className="font-display text-xs tracking-widest text-accent mb-3">REAPER TECH</h3>
          <ul className="space-y-2 text-sm">
            <li><Link to="/about" className="text-muted-foreground hover:text-primary">About us</Link></li>
            <li><Link to="/escrow" className="text-muted-foreground hover:text-primary">Escrow</Link></li>
            <li><Link to="/terms" className="text-muted-foreground hover:text-primary">Terms & Privacy</Link></li>
          </ul>
        </div>
      </div>
      <p className="max-w-6xl mx-auto mt-10 pt-6 border-t border-border text-xs text-muted-foreground">© {new Date().getFullYear()} Reaper Tech</p>
    </footer>
  );
};

export default Footer;
