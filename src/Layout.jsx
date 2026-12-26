import React, { useEffect, useState } from "react";

// Shared top bar. On the homepage section links are in-page anchors;
// on other pages (base="/") they point back to the homepage sections.
// Phones get a menu button that opens a dropdown with the same links.
export function SiteHeader({ base = "" }) {
  const [open, setOpen] = useState(false);
  const links = [
    { label: "Research", href: `${base}#pubs` },
    { label: "Experience", href: `${base}#experience` },
    { label: "Photography", href: "/photography/" },
    { label: "Contact", href: `${base}#contact` },
  ];

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <header className="sticky top-0 z-20 border-b border-earth-200 bg-earth-50/80 backdrop-blur">
      <div className="mx-auto max-w-screen px-4 py-4 flex items-center justify-between">
        <a href="/" className="text-brand-700 font-semibold tracking-tight">Nigel Doering</a>
        <nav className="hidden sm:flex items-center gap-6 text-sm">
          {links.slice(0, 3).map((l) => (
            <a key={l.label} href={l.href} className="hover:text-brand-700">{l.label}</a>
          ))}
          <a
            href={links[3].href}
            className="px-3 py-1.5 rounded-lg bg-brand text-white font-medium shadow-soft hover:opacity-95"
          >
            Contact
          </a>
        </nav>
        <button
          type="button"
          className="sm:hidden -mr-2 flex h-10 w-10 items-center justify-center rounded-lg text-brand-700 hover:bg-earth-100"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((o) => !o)}
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
          </svg>
        </button>
      </div>
      {open && (
        <nav id="mobile-menu" className="sm:hidden border-t border-earth-200 bg-earth-50 px-4 py-2">
          {links.map((l) => (
            <a
              key={l.label}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block rounded-lg px-2 py-3 text-base text-earth-900 hover:bg-earth-100 hover:text-brand-700"
            >
              {l.label}
            </a>
          ))}
        </nav>
      )}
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
