import { tr } from "../i18n";
import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

export interface ModuleLink {
  to: string;
  label: string;
  end?: boolean;
}

export default function ModuleLayout({ title, subtitle, links, children }: { title: string; subtitle: string; links: ModuleLink[]; children: ReactNode }) {
  return (
    <main className="container-page workspace-page">
      <div className="workspace-heading">
        <p className="workspace-kicker">{tr("CampusHub workspace")}</p>
        <h1 className="workspace-title">{tr(title)}</h1>
        <p className="workspace-subtitle">{tr(subtitle)}</p>
      </div>
      <div className="workspace-grid">
        <aside className="workspace-sidebar">
          <p className="workspace-sidebar__label">{tr("Workspace")}</p>
          <nav className="workspace-sidebar__nav" aria-label={tr("{{title}} navigation", { title: tr(title) })}>
            {links.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                className={({ isActive }) => `workspace-sidebar__link${isActive ? " is-active" : ""}`}
              >
                {tr(link.label)}
              </NavLink>
            ))}
          </nav>
        </aside>
        <section className="workspace-content">{children}</section>
      </div>
    </main>
  );
}
