import Link from "next/link";
import { siteConfig } from "@/config/site.config";

export function SiteFooter() {
  return (
    <footer className="relative border-t border-white/10 bg-deep-space overflow-hidden">
      {/* Subtle cosmic visual treatment via CSS gradient */}
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom,_var(--tw-gradient-stops))] from-srustiq-violet/5 via-transparent to-transparent pointer-events-none" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10">
          <div className="md:col-span-2 space-y-4">
            <span className="font-display font-bold text-2xl tracking-wider text-gradient-srustiq">
              {siteConfig.name}
            </span>
            <p className="text-secondary text-sm max-w-sm leading-relaxed">
              {siteConfig.description}
            </p>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-primary uppercase tracking-wider mb-4">
              Navigation
            </h3>
            <ul className="space-y-3">
              {siteConfig.navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="text-sm text-secondary hover:text-primary transition-colors"
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="font-display text-sm font-semibold text-primary uppercase tracking-wider mb-4">
              Contact
            </h3>
            <p className="text-sm text-secondary mb-2">Reach out to our team:</p>
            <a
              href={`mailto:${siteConfig.contactEmail}`}
              className="text-sm font-medium text-srustiq-violet hover:underline"
            >
              {siteConfig.contactEmail}
            </a>
          </div>
        </div>

        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-xs text-secondary">
            &copy; {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <p className="text-xs text-secondary/60">
            One Universe. Infinite Intelligence.
          </p>
        </div>
      </div>
    </footer>
  );
}