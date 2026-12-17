import React from 'react';
import { Facebook, Instagram, Mail, MapPin, Phone, Shield } from 'lucide-react';
import { useCms } from '../../context/CmsContext';
import { useAuth } from '../../context/AuthContext';

interface FooterProps {
  onNavigate: (href: string) => void;
}

export const Footer: React.FC<FooterProps> = ({ onNavigate }) => {
  const { footer, global } = useCms();
  const { isAuthorizedStaff } = useAuth();
  const adminHref = isAuthorizedStaff ? '/admin/dashboard' : '/admin/login';

  const handleLinkClick = (
    event: React.MouseEvent<HTMLAnchorElement>,
    href: string,
  ) => {
    event.preventDefault();
    onNavigate(href);
  };

  return (
    <footer className="border-t border-[#A88A36]/35 bg-[#10291F] text-[#F8F6EF]">
      <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-8 lg:px-12 lg:py-20">
        <div className="grid grid-cols-1 gap-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-10">
          {/* Column 1: Original Logo & Resort Narrative */}
          <div className="lg:col-span-4">
            <a
              href="/"
              onClick={(e) => handleLinkClick(e, '/')}
              aria-label={`${global.siteName} — Home`}
              className="inline-flex items-center border border-[#A88A36]/40 bg-[#F8F6EF] px-3 py-1.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A88A36]"
            >
              <img
                src={global.logoUrl}
                alt={global.siteName}
                referrerPolicy="no-referrer"
                loading="lazy"
                className="h-[64px] w-auto object-contain mix-blend-multiply"
              />
            </a>

            <p className="mt-6 max-w-sm font-[family-name:var(--font-body)] text-[14px] font-light leading-[1.78] text-[#F8F6EF]/76">
              {footer.narrative}
            </p>
          </div>

          {/* Column 2: Quick Links */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DFC57B]">
              Quick Links
            </h3>
            <ul className="mt-5 space-y-3">
              {footer.quickLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className="font-[family-name:var(--font-body)] text-[13.5px] font-light text-[#F8F6EF]/80 transition-colors duration-200 hover:text-[#DFC57B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Explore */}
          <div className="lg:col-span-2">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DFC57B]">
              Explore
            </h3>
            <ul className="mt-5 space-y-3">
              {footer.exploreLinks.map((link) => (
                <li key={link.href}>
                  <a
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className="font-[family-name:var(--font-body)] text-[13.5px] font-light text-[#F8F6EF]/80 transition-colors duration-200 hover:text-[#DFC57B] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a
                  href={adminHref}
                  onClick={(e) => handleLinkClick(e, adminHref)}
                  className="font-[family-name:var(--font-body)] text-[13.5px] font-medium text-[#DFC57B] transition-colors duration-200 hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                >
                  Admin Panel
                </a>
              </li>
            </ul>
          </div>

          {/* Column 4: Contact, Social & Admin Portal */}
          <div className="lg:col-span-4">
            <h3 className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#DFC57B]">
              Contact
            </h3>

            <ul className="mt-5 space-y-4 font-[family-name:var(--font-body)] text-[13.5px] font-light text-[#F8F6EF]/82">
              <li className="flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#A88A36]"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <span>{global.shortAddress}.</span>
              </li>

              <li className="flex items-center gap-3">
                <Phone
                  className="h-4 w-4 shrink-0 text-[#A88A36]"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <a
                  href={global.phoneHref}
                  className="tabular-nums transition-colors duration-200 hover:text-[#DFC57B]"
                >
                  {global.phoneDisplay}
                </a>
              </li>

              <li className="flex items-center gap-3">
                <Mail
                  className="h-4 w-4 shrink-0 text-[#A88A36]"
                  strokeWidth={1.6}
                  aria-hidden="true"
                />
                <a
                  href={`mailto:${global.email}`}
                  className="transition-colors duration-200 hover:text-[#DFC57B]"
                >
                  {global.email}
                </a>
              </li>
            </ul>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              {global.instagramHref ? (
                <a
                  href={global.instagramHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Sambodhi Retreat on Instagram"
                  className="inline-flex h-10 w-10 items-center justify-center border border-[#A88A36]/35 text-[#DFC57B] transition-colors duration-200 hover:border-[#DFC57B] hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                >
                  <Instagram className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </a>
              ) : null}

              {global.facebookHref ? (
                <a
                  href={global.facebookHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Sambodhi Retreat on Facebook"
                  className="inline-flex h-10 w-10 items-center justify-center border border-[#A88A36]/35 text-[#DFC57B] transition-colors duration-200 hover:border-[#DFC57B] hover:bg-[#173D32] hover:text-[#FFFFFF] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
                >
                  <Facebook className="h-4 w-4" strokeWidth={1.6} aria-hidden="true" />
                </a>
              ) : null}

              <a
                href={adminHref}
                onClick={(e) => handleLinkClick(e, adminHref)}
                className="inline-flex h-10 items-center gap-2 border border-[#A88A36]/55 bg-[#173D32]/65 px-4 text-[11px] font-semibold uppercase tracking-[0.16em] text-[#DFC57B] transition-colors duration-200 hover:border-[#A88A36] hover:bg-[#A88A36] hover:text-[#10291F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A88A36]"
              >
                <Shield className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                <span>Admin Panel</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Legal & Copyright Bar */}
      <div className="border-t border-[#A88A36]/20 bg-[#0B1E16]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-4 px-6 py-5 text-[12px] text-[#F8F6EF]/65 sm:flex-row sm:px-8 lg:px-12">
          <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1">
            {footer.policyLinks.map((policy, idx) => (
              <React.Fragment key={policy.href}>
                {idx > 0 ? (
                  <span aria-hidden="true" className="text-[#A88A36]/45">
                    |
                  </span>
                ) : null}
                <a
                  href={policy.href}
                  onClick={(e) => handleLinkClick(e, policy.href)}
                  className="transition-colors duration-200 hover:text-[#DFC57B]"
                >
                  {policy.label}
                </a>
              </React.Fragment>
            ))}
            <span aria-hidden="true" className="text-[#A88A36]/45">
              |
            </span>
            <a
              href={adminHref}
              onClick={(e) => handleLinkClick(e, adminHref)}
              className="font-medium text-[#DFC57B] transition-colors duration-200 hover:text-[#FFFFFF]"
            >
              Admin Panel
            </a>
          </div>

          <p className="text-center sm:text-right">{footer.copyrightText}</p>
        </div>
      </div>
    </footer>
  );
};
