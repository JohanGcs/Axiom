"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronsLeft, ChevronsRight, Ellipsis, X } from "lucide-react";
import { usePreferences } from "../../components/preferences-provider";
import { activeSection, icons, primary, secondary, type Section } from "../../components/navigation";
import { Brand } from "../../components/brand";

export default function Workspace({ children }: { children: ReactNode }) {
  const { messages: m } = usePreferences();
  const active = activeSection(usePathname());
  const [collapsed, setCollapsed] = useState(false);
  const menu = useRef<HTMLDialogElement>(null);
  const moreActive = secondary.some(item => item === active);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("axiom-rail") === "compact";
      const frame = requestAnimationFrame(() => setCollapsed(saved));
      return () => cancelAnimationFrame(frame);
    } catch { /* Storage is optional. */ }
  }, []);

  useEffect(() => {
    const breakpoint = matchMedia("(min-width: 768px)");
    const wide = matchMedia("(min-width: 1024px)");
    const close = () => menu.current?.close();
    breakpoint.addEventListener("change", close);
    wide.addEventListener("change", close);
    return () => {
      breakpoint.removeEventListener("change", close);
      wide.removeEventListener("change", close);
    };
  }, []);

  useEffect(() => {
    menu.current?.close();
    if (active) document.title = m[active] + " · Axiom";
  }, [active, m]);

  function toggle() {
    setCollapsed(!collapsed);
    try {
      localStorage.setItem("axiom-rail", collapsed ? "full" : "compact");
    } catch { /* The rail still works for this session. */ }
  }

  function item(key: Section) {
    const Icon = icons[key];
    return (
      <Link key={key} href={"/" + key} className="nav-item" aria-label={m[key]}
        aria-current={active === key ? "page" : undefined} onClick={() => menu.current?.close()}>
        <Icon aria-hidden="true" /><span>{m[key]}</span>
      </Link>
    );
  }

  return (
    <div className="workspace" data-compact={collapsed}>
      <a className="skip" href="#main">{m.skip}</a>
      <aside className="rail">
        <div className="rail-top">
          <Brand />
          <button className="desktop-toggle" onClick={toggle} aria-expanded={!collapsed}
            aria-label={collapsed ? m.expand : m.collapse} title={collapsed ? m.expand : m.collapse}>
            {collapsed ? <ChevronsRight /> : <ChevronsLeft />}
          </button>
          <button className="tablet-toggle" aria-label={m.expand} aria-haspopup="dialog"
            onClick={() => menu.current?.showModal()}><ChevronsRight /></button>
        </div>
        <nav aria-label={m.navigation}>
          {primary.map(item)}
          <hr />
          {secondary.map(item)}
        </nav>
      </aside>
      <div className="content">
        <header className="bar"><Brand /><span>{active && m[active]}</span></header>
        <main id="main" tabIndex={-1}>{children}</main>
      </div>
      <nav className="bottom" aria-label={m.navigation}>
        {primary.map(item)}
        <button className="nav-item" aria-haspopup="dialog" data-selected={moreActive}
          onClick={() => menu.current?.showModal()}><Ellipsis aria-hidden="true" />{m.more}</button>
      </nav>
      <dialog ref={menu} aria-labelledby="menu-title">
        <div className="menu-header">
          <h2 id="menu-title"><span>{m.more}</span><span>{m.navigation}</span></h2>
          <button aria-label={m.close} onClick={() => menu.current?.close()}><X /></button>
        </div>
        <div className="tablet-links">{primary.map(item)}</div>
        {secondary.map(item)}
      </dialog>
    </div>
  );
}
