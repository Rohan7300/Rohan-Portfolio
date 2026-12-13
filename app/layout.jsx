import { Bricolage_Grotesque, IBM_Plex_Sans } from "next/font/google";
import profile from "@/data/profile";
import SiteNav from "@/components/SiteNav";
import AssistantChat from "@/components/AssistantChat";
import "./globals.css";

const display = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });
const body = IBM_Plex_Sans({ subsets: ["latin"], weight: ["400", "500"], variable: "--font-body", display: "swap" });

export const metadata = {
  title: `${profile.name} | ${profile.role}`,
  description: profile.summary,
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable}`}>
      <body>
        <SiteNav />
        {children}
        <AssistantChat />
        <footer className="site-footer">
          <span>© 2026 {profile.name}</span>
          <span>Thoughtful infrastructure, shipped steadily.</span>
        </footer>
      </body>
    </html>
  );
}
