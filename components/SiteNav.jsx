"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import ThemeToggle from "@/components/ThemeToggle";
import { authClient } from "@/lib/auth-client";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/blog", label: "Journal" },
  { href: "/contact", label: "Contact" },
];

export default function SiteNav() {
  const pathname = usePathname();
  const { data: session, isPending } = authClient.useSession();
  const accountLabel = isPending ? "Account" : session?.user ? "Account" : "Sign in";
  const siteLinks = [...links, { href: "/account", label: accountLabel }];

  return (
    <header className="site-header">
      <Link className="wordmark" href="/" aria-label="Rohan Negi, home">rn<span>.</span></Link>
      <nav className="site-links" aria-label="Main navigation">
        {siteLinks.map((link) => {
          const active = pathname === link.href || (link.href === "/blog" && pathname.startsWith("/blog/"));
          return (
            <Link key={link.href} href={link.href} aria-current={active ? "page" : undefined}>
              {link.label}
            </Link>
          );
        })}
      </nav>
      <div className="nav-tools">
        <Link className="nav-availability" href="/contact"><span className="status-dot" /> Available for a chat</Link>
        <ThemeToggle />
      </div>
    </header>
  );
}