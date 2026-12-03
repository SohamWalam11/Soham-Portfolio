import Image from "next/image";
import Link from "next/link";
import { Briefcase, FileText, GraduationCap, Mail, MapPin, UserRoundSearch } from "lucide-react";
import { CopyButton } from "@/components/copy-button";
import { FlipText } from "@/components/flip-text";
import { GitHubIcon, LinkedInIcon, VerifiedIcon } from "@/components/icons";
import { WithMentions } from "@/components/project-mention";
import { profile } from "@/data/profile";

/**
 * Left column on wide screens (xl+): who Soham is, how to reach him and what he's doing now.
 * Below xl the same content appears in the main column instead (ProfileHeader, Overview, Socials, Now).
 */
export function Sidebar() {
  const links = [
    { href: profile.github, label: "GitHub", icon: <GitHubIcon className="size-3.5" /> },
    { href: profile.linkedin, label: "LinkedIn", icon: <LinkedInIcon className="size-3.5" /> },
    ...profile.registries.map((r) => ({
      href: r.href,
      label: r.label,
      // eslint-disable-next-line @next/next/no-img-element
      icon: <img src={r.logo} alt="" className="size-3.5 object-contain" />,
    })),
  ];

  return (
    <div className="flex flex-col">
      <div className="border-b p-5">
        <Image src={profile.avatar} alt={profile.name} width={96} height={96} loading="eager" fetchPriority="high" sizes="96px" className="size-24 rounded-full bg-muted ring-1 ring-edge ring-offset-2 ring-offset-background" />
        <h1 className="mt-4 flex items-center gap-1.5 text-2xl font-semibold tracking-tight">
          {profile.name}
          <VerifiedIcon className="size-4.5" />
        </h1>
        <p className="mt-1 h-5 font-mono text-xs text-muted-foreground">
          <FlipText words={profile.roles} />
        </p>
        {profile.status && (
          <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs text-muted-foreground">
            <span className="size-1.5 rounded-full bg-emerald-500" />
            {profile.status}
          </span>
        )}
      </div>

      <ul className="space-y-2 border-b p-5 text-xs text-muted-foreground">
        <li className="flex items-center gap-2">
          <Briefcase className="size-3.5 shrink-0" />
          <span>
            {profile.currentRole.title} @ <span className="font-medium text-foreground">{profile.currentRole.company}</span>
          </span>
        </li>
        <li className="flex items-center gap-2">
          <GraduationCap className="size-3.5 shrink-0" />
          {profile.education}
        </li>
        <li className="flex items-center gap-2">
          <MapPin className="size-3.5 shrink-0" />
          {profile.location}
        </li>
        <li className="flex items-center gap-1">
          <Mail className="size-3.5 shrink-0" />
          <a href={`mailto:${profile.email}`} className="ml-1 truncate hover:text-foreground hover:underline">
            {profile.email}
          </a>
          <CopyButton value={profile.email} label="Copy email" className="size-6" />
        </li>
      </ul>

      <div className="grid grid-cols-2 gap-1.5 border-b p-5">
        {links.map((l) => (
          <a
            key={l.label}
            href={l.href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            {l.icon}
            <span className="truncate">{l.label}</span>
          </a>
        ))}
        {profile.resume && (
          <a
            href={profile.resume}
            download="Soham_Walam_Resume.pdf"
            className="col-span-2 flex items-center justify-center gap-1.5 rounded-md bg-foreground px-2 py-2 text-xs font-medium text-background"
          >
            <FileText className="size-3.5" /> Download resume
          </a>
        )}
        <Link href="/recruiter" className="col-span-2 flex items-center justify-center gap-1.5 rounded-md border px-2 py-2 text-xs font-medium hover:bg-muted">
          <UserRoundSearch className="size-3.5" /> Recruiter view
        </Link>
      </div>

      <div className="p-5">
        <p className="text-[11px] font-medium tracking-wide text-muted-foreground uppercase">Now</p>
        <ul className="mt-2 space-y-2 text-xs text-muted-foreground">
          {profile.now.items.map((item) => (
            <li key={item} className="flex gap-1.5">
              <span className="text-muted-foreground/60">→</span>
              <span>
                <WithMentions text={item} />
              </span>
            </li>
          ))}
        </ul>
        <p className="mt-3 font-mono text-[11px] text-muted-foreground/70">Updated {profile.now.updated}</p>
      </div>
    </div>
  );
}
