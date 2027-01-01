import Link from "next/link";
import type {
  NavigationItem,
  ProfileFacts,
  SocialLink,
} from "@/content";
import { searchIndex } from "@/content/search-index";
import { siteUrl } from "@/lib/site-url";
import { SearchPalette } from "../search/SearchPalette";
import { ThemeController } from "../ThemeController";
import { DeepLinkFocus } from "./DeepLinkFocus";
import { SiteNavigation } from "./Navigation";

export interface SiteShellProps {
  children: React.ReactNode;
  navigation: readonly NavigationItem[];
  profile: ProfileFacts;
  socialLinks: readonly SocialLink[];
}

function FooterLink({ link }: { link: SocialLink }) {
  const opensNewWindow = link.platform !== "email";

  return (
    <a
      href={link.url}
      rel={opensNewWindow ? "noreferrer noopener" : undefined}
      target={opensNewWindow ? "_blank" : undefined}
    >
      <span>{link.label}</span>
      {opensNewWindow ? (
        <span className="footer-link-note">opens in a new tab</span>
      ) : null}
    </a>
  );
}

export function SiteShell({
  children,
  navigation,
  profile,
  socialLinks,
}: SiteShellProps) {
  const orderedNavigation = [...navigation].sort(
    (left, right) => left.order - right.order,
  );

  return (
    <>
      <a className="skip-link" href="#main-content">
        Skip to main content
      </a>
      <header className="site-header">
        <div className="page-container site-header-inner">
          <Link aria-label={`${profile.name}, home`} className="site-brand" href="/">
            <span aria-hidden="true" className="site-brand-mark">
              JR
            </span>
            <span className="site-brand-name">{profile.name}</span>
          </Link>
          <div className="site-header-actions">
            <SearchPalette documents={searchIndex} />
            <SiteNavigation items={orderedNavigation} />
            <ThemeController />
          </div>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        {children}
      </main>

      <footer className="site-footer" id="contact">
        <div className="page-container site-footer-grid">
          <div className="site-footer-intro">
            <p className="site-footer-title">Build something useful together.</p>
            <p>{profile.availability}</p>
            <a className="site-footer-email" href={`mailto:${profile.email}`}>
              {profile.email}
            </a>
          </div>

          <nav aria-label="Footer" className="site-footer-navigation">
            <p className="site-footer-label">Explore</p>
            <ul>
              {orderedNavigation.map((item) => (
                <li key={item.slug}>
                  <Link href={item.href}>{item.label}</Link>
                </li>
              ))}
              <li>
                <a download href={siteUrl(profile.resumePath)}>
                  Résumé <span className="footer-link-note">PDF download</span>
                </a>
              </li>
            </ul>
          </nav>

          <div className="site-footer-social">
            <p className="site-footer-label">Contact and profiles</p>
            <ul>
              {socialLinks.map((link) => (
                <li key={link.slug}>
                  <FooterLink link={link} />
                </li>
              ))}
            </ul>
          </div>

          <div className="site-footer-meta">
            <p>{profile.location}</p>
            <p>Designed and built by {profile.name}.</p>
          </div>
        </div>
      </footer>
      <DeepLinkFocus />
    </>
  );
}
