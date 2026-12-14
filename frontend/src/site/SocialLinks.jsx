import { Globe, Mail, MessageCircle } from "lucide-react";
import { GitHubIcon, LinkedInIcon, XIcon } from "../components/BrandIcons";

export function socialItems(profile) {
  if (!profile) return [];
  return [
    { href: profile.github_url, label: "GitHub", Icon: GitHubIcon },
    { href: profile.linkedin_url, label: "LinkedIn", Icon: LinkedInIcon },
    { href: profile.twitter_url, label: "X / Twitter", Icon: XIcon },
    { href: profile.website_url, label: "Website", Icon: Globe },
    { href: profile.email ? `mailto:${profile.email}` : "", label: "Email", Icon: Mail },
    { href: profile.phone ? `https://wa.me/92${profile.phone.replace(/\D/g, "").replace(/^0/, "")}` : "", label: "WhatsApp", Icon: MessageCircle },
  ].filter((item) => item.href);
}

export default function SocialLinks({ profile, size = "md", className = "" }) {
  const items = socialItems(profile);
  if (!items.length) return null;
  const dimension = size === "sm" ? "h-9 w-9" : "h-10 w-10";
  return (
    <ul className={`flex flex-wrap items-center gap-2 ${className}`}>
      {items.map(({ href, label, Icon }) => (
        <li key={label}>
          <a
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            aria-label={label}
            title={label}
            className={`${dimension} grid place-items-center rounded-full border border-line bg-surface/80 text-ink-soft shadow-sm transition hover:-translate-y-0.5 hover:border-brand/35 hover:text-brand`}
          >
            <Icon className="h-4 w-4" aria-hidden="true" />
          </a>
        </li>
      ))}
    </ul>
  );
}
