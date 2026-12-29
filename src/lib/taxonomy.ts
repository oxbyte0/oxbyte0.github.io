export const SYSTEMS = ['linux', 'windows', 'freebsd', 'other'] as const;
export const DIFFICULTIES = ['easy', 'medium', 'hard', 'insane'] as const;

const ACRONYMS: Record<string, string> = {
  'active-directory': 'Active Directory',
  adcs: 'AD CS',
  bloodhound: 'BloodHound',
  dcsync: 'DCSync',
  freebsd: 'FreeBSD',
  gmsa: 'gMSA',
  lfi: 'LFI and path traversal',
  mssql: 'MSSQL',
  snmp: 'SNMP',
  'sql-injection': 'SQL injection',
  ssrf: 'SSRF',
  ssti: 'SSTI',
  wifi: 'Wi-Fi',
  xslt: 'XSLT',
  xss: 'XSS',
};

/** "password-cracking" → "Password cracking", "xss" → "XSS". */
export function label(slug: string): string {
  const words = slug.replaceAll('-', ' ');
  return ACRONYMS[slug] ?? words.charAt(0).toUpperCase() + words.slice(1);
}
