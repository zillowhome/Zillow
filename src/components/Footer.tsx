import { Link } from "react-router-dom";
import { MapPin } from "lucide-react";

export default function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-8 text-sm text-neutral-500 sm:flex-row sm:justify-between sm:px-6">
        <p className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-primary-600" />
          HomeSeek — find a place you'll love
        </p>
        <nav className="flex items-center gap-4">
          <Link to="/" className="transition hover:text-neutral-800">
            Home
          </Link>
          <Link to="/search" className="transition hover:text-neutral-800">
            Search homes
          </Link>
          <Link to="/favorites" className="transition hover:text-neutral-800">
            Saved homes
          </Link>
        </nav>
        <p className="text-xs text-neutral-400">
          Demo listings with stock photos. Not a real brokerage.
        </p>
      </div>
    </footer>
  );
}
