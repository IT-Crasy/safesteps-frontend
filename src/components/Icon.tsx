/**
 * Inline SVG only. The app must make no network request after load — the e2e
 * suite asserts an empty request log for the whole journey — so there is no
 * icon font, no sprite sheet and no external image host.
 */
export type IconName =
  | 'profile' | 'lock' | 'alert' | 'book' | 'key' | 'shield'
  | 'loop' | 'chat' | 'check' | 'eye' | 'cloud-off';

const paths: Record<IconName, string> = {
  profile: 'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M3 21c0-4 3-7 8-7 M18 14v7 M14.5 17.5h7',
  lock: 'M6 10V8a6 6 0 1 1 12 0v2 M4 10h16v12H4z M12 15v3',
  alert: 'M12 2l8 4v6c0 5-4 8-8 10-4-2-8-5-8-10V6z M12 8v5 M12 16v.2',
  book: 'M12 6Q8 3 2 4v15q6-1 10 2 4-3 10-2V4q-6-1-10 2v15',
  key: 'M14 12a5 5 0 1 0-3 3L6 20H3v-3l6-6 M16 7h.01',
  shield: 'M12 3l8 3v5c0 5-5 8-8 10-3-2-8-5-8-10V6z M8.5 12l2.2 2.3 4.8-5',
  loop: 'M4 11a8 8 0 1 1 2 7 M4 5v6h6',
  chat: 'M3 4h18v13H9l-5 4v-4H3z M7 9h10 M7 12h6',
  check: 'M4 12.5l5 5L20 6.5',
  eye: 'M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7 M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  'cloud-off': 'M4 4l16 16 M7 18h10a4 4 0 0 0 1.2-7.8A6 6 0 0 0 7.5 8.3 M5.2 9.6A4 4 0 0 0 6 18',
};

/** Decorative by default: every icon in the app sits beside its own text. */
export function Icon({ name, size = 26 }: { name: IconName | string; size?: number }) {
  const path = paths[name as IconName];
  if (!path) return null;
  return (
    <svg aria-hidden="true" focusable="false" width={size} height={size} viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d={path} />
    </svg>
  );
}

/** A locally drawn path illustration: no external image service or font. */
export function Trail() {
  return (
    <svg viewBox="0 0 340 210" aria-hidden="true" focusable="false">
      <defs>
        <pattern id="safesteps-dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" fill="#96b5a4" />
        </pattern>
      </defs>
      <rect width="340" height="210" rx="18" fill="#e3eddf" />
      <rect width="340" height="210" rx="18" fill="url(#safesteps-dots)" />
      <circle cx="265" cy="49" r="27" fill="#f4c777" />
      <path d="M0 142 Q50 95 112 139 T250 118 T340 97V210H0" fill="#b5cdb4" />
      <path d="M0 170 Q70 128 138 161 T267 143 T340 143 V210H0" fill="#8bb19a" />
      <path d="M26 190 Q41 157 97 158 T162 133 Q168 118 144 115 T155 97 Q196 94 215 78 T245 65"
        stroke="#fcf9e6" strokeWidth="18" fill="none" />
      <g stroke="#23584a" strokeWidth="4" fill="#fff8df">
        <circle cx="99" cy="158" r="8" /><circle cx="158" cy="98" r="7" />
        <path d="M243 69V26" /><path d="M245 25l31 7-31 13" fill="#166554" />
      </g>
      <g fill="#23584a"><path d="M47 139l12-27 12 27h-8v8h-7v-8z M284 136l14-31 14 31h-10v8h-7v-8z" /></g>
    </svg>
  );
}
