/** Everything about the site that isn't a writeup. Change it here, once. */
export const SITE = {
  url: 'https://oxbyte.blog',
  title: 'oxbyte',
  author: 'oxbyte',
  tagline: 'HackTheBox writeups by oxbyte, penetration tester.',
  description: 'HackTheBox writeups by oxbyte. Linux, Windows and Active Directory machines, step by step.',
  github: 'https://github.com/oxbyte0',
  /** The contact page, encoded so that text searches and simple scrapers don't connect it to this site. */
  contact: atob('aHR0cHM6Ly93d3cubGlua2VkaW4uY29tL2luL3Nrb21yb24='),
  repo: 'https://github.com/oxbyte0/oxbyte0.github.io',
  /** Buttondown username. Empty means RSS only; a name switches on the email form. */
  newsletter: '',
} as const;

export const NAV = [
  { label: 'Writeups', href: '/archive/' },
  { label: 'Profile', href: '/profile/' },
] as const;
