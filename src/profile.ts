/**
 * What the profile page says. The site is published under the name oxbyte.
 *
 * Never add a real name, employer, city, school, language list, private email or
 * another account name. Two of those together are enough to identify a person,
 * and this repository keeps its history in public.
 */
export interface Project {
  name: string;
  summary: string;
  url: string;
  built: string[];
}
export interface Claim {
  area: string;
  /** Writeups with any of these tags are listed under it. */
  tags: string[];
}

export const PROFILE = {
  role: 'Penetration tester for infrastructure, Active Directory and web applications',

  claims: [
    {
      area: 'Web applications',
      tags: ['xss', 'sql-injection', 'ssti', 'command-injection', 'deserialization', 'lfi', 'xslt', 'git-exposure'],
    },
    { area: 'Active Directory and Windows', tags: ['active-directory', 'kerberos', 'adcs', 'dcsync', 'mssql'] },
    { area: 'Linux and containers', tags: ['sudo', 'docker', 'kubernetes'] },
    { area: 'Password cracking and wireless', tags: ['password-cracking', 'wifi', 'snmp'] },
    { area: 'Reverse engineering and phishing', tags: ['reverse-engineering', 'phishing'] },
  ] satisfies Claim[],

  tools: [
    ['Offensive', 'Burp Suite, BloodHound, Impacket, CrackMapExec, Mimikatz, Metasploit, Nmap, SQLmap, Ghidra'],
    ['Defensive', 'Wazuh, Snort, ELK Stack, Wireshark, Nessus, OpenVAS'],
    ['Code', 'Python, Bash, PowerShell'],
    ['Infrastructure', 'Linux, Windows Server, Docker, Ansible, Proxmox, VMware ESXi, Nginx'],
    ['Frameworks', 'MITRE ATT&CK, OWASP Top 10, CVSS, NIST CSF, ISO 27001'],
  ] as [string, string][],

  projects: [
    {
      name: 'oxbyte.blog',
      summary: 'This site. Every release is tested for accessibility, broken links and leaked secrets.',
      url: 'https://github.com/oxbyte0/oxbyte0.github.io',
      built: ['Astro', 'TypeScript', 'GitHub Actions', 'Playwright'],
    },
  ] satisfies Project[],
};
