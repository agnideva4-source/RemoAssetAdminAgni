import type { FooterSection } from "@/lib/interface/auth";
import { FaInstagram } from "react-icons/fa";
import { FaXTwitter, FaYoutube } from "react-icons/fa6";

export const defaultFooterSections: FooterSection[] = [
  {
    title: "Solutions",
    links: [
      { label: "IT Asset Tracking", href: "/it-asset-tracking" },
      { label: "Life cycle Management", href: "/life-cycle-management" },
      { label: "Remote Device Monitoring", href: "/remote-device-monitoring" },
      { label: "Compliance & Security", href: "/compliance-and-security" },
    ],
  },
  {
    title: "Industries",
    links: [
      { label: "Startups & SMBs", href: "/startups-and-smbs" },
      { label: "Remote & Hybrid Teams", href: "/remote-and-hybrid-teams" },
      { label: "Healthcare", href: "/healthcare" },
      { label: "Education", href: "/education" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "Blog", href: "/blog" },
      { label: "Case Studies", href: "/case-studies" },
      { label: "Whitepapers", href: "/whitepapers" },
      { label: "Documentation", href: "/documentation" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About Us", href: "/about-us" },
      { label: "Leadership Teams", href: "/leadership-teams" },
      { label: "Careers", href: "/careers" },
      { label: "Contact", href: "/contact" },
    ],
  },
];

export const defaultFooterDescription =
  "The all-in-one remote IT asset management platform trusted by 500+ companies worldwide. Streamline your device lifecycle from procurement to recovery.";

export const defaultFooterSocials = [
  { label: "Instagram", href: "/instagram", icons: FaInstagram },
  { label: "Twitter", href: "/twitter", icons: FaXTwitter },
  { label: "Youtube", href: "/youtube", icons: FaYoutube },
];

export const defaultFooterBottom = [
  { label: "Privacy Policy", href: "/privacy-policy" },
  { label: "Terms of Service", href: "/terms-of-service" },
  { label: "Cookie Policy", href: "/cookie-policy" },
  { label: "GDPR", href: "/gdpr" },
];
