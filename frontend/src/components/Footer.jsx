const FacebookIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M14 8.5h2V5.6c-.35-.05-1.54-.15-2.94-.15-2.9 0-4.9 1.77-4.9 5.03v2.62H5.3v3.24h2.86V22h3.35v-9.66h2.85l.45-3.24h-3.3V10.9c0-.94.26-1.58 1.64-1.58Z" />
  </svg>
);
const TwitterIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="currentColor" {...props}>
    <path d="M19.6 7.55c.01.15.01.3.01.44 0 4.5-3.43 9.69-9.7 9.69-1.93 0-3.72-.56-5.23-1.53.27.03.53.04.81.04 1.6 0 3.07-.54 4.24-1.46a3.42 3.42 0 0 1-3.19-2.37c.21.03.42.05.64.05.31 0 .61-.04.9-.12A3.41 3.41 0 0 1 4.4 8.9v-.04c.46.25.98.41 1.54.43a3.41 3.41 0 0 1-1.05-4.55 9.68 9.68 0 0 0 7.02 3.56 3.4 3.4 0 0 1 5.8-3.1 6.85 6.85 0 0 0 2.16-.82 3.4 3.4 0 0 1-1.5 1.88 6.8 6.8 0 0 0 1.95-.53 6.94 6.94 0 0 1-1.72 1.82Z" />
  </svg>
);
const InstagramIcon = (props) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" {...props}>
    <rect x="3.5" y="3.5" width="17" height="17" rx="5" />
    <circle cx="12" cy="12" r="4" />
    <circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none" />
  </svg>
);

const socials = [
  { icon: FacebookIcon, label: "Facebook" },
  { icon: TwitterIcon, label: "Twitter" },
  { icon: InstagramIcon, label: "Instagram" },
];

export default function Footer() {
  return (
    <footer className="mt-auto border-t border-border bg-white">
      <div className="mx-auto flex max-w-container flex-col items-center gap-4 px-4 py-8 sm:flex-row sm:justify-between sm:px-6">
        <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm font-medium text-muted">
          <a href="#" className="transition hover:text-stone-900">
            About Us
          </a>
          <a href="#" className="transition hover:text-stone-900">
            Contact
          </a>
          <a href="#" className="transition hover:text-stone-900">
            Terms &amp; Conditions
          </a>
        </div>

        <div className="flex items-center gap-2">
          {socials.map((s) => {
            const Icon = s.icon;
            return (
              <a
                key={s.label}
                href="#"
                aria-label={s.label}
                className="grid h-9 w-9 place-items-center rounded-full border border-border text-stone-500 transition hover:border-brand/40 hover:text-brand"
              >
                <Icon width={16} height={16} />
              </a>
            );
          })}
        </div>
      </div>
    </footer>
  );
}
