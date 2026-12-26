import React from "react";

// Shared top bar. On the homepage section links are in-page anchors;
// on other pages (base="/") they point back to the homepage sections.
export function SiteHeader({ base = "" }) {
  return (
    <header className="sticky top-0 z-20 border-b border-earth-200 bg-earth-50/80 backdrop-blur">
      <div className="mx-auto max-w-screen px-4 py-4 flex items-center justify-between">
        <a href="/" className="text-brand-700 font-semibold tracking-tight">Nigel Doering</a>
        <nav className="hidden sm:flex items-center gap-6 text-sm">
          <a href={`${base}#pubs`} className="hover:text-brand-700">Research</a>
          <a href={`${base}#experience`} className="hover:text-brand-700">Experience</a>
          <a href="/photography/" className="hover:text-brand-700">Photography</a>
          <a
            href={`${base}#contact`}
            className="px-3 py-1.5 rounded-lg bg-brand text-white font-medium shadow-soft hover:opacity-95"
          >
            Contact
          </a>
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="mt-8 border-t border-earth-200">
      <div className="mx-auto max-w-screen px-4 py-8 text-sm text-earth-700/80">
        © {new Date().getFullYear()} Nigel Doering · San Diego, CA
      </div>
    </footer>
  );
}
