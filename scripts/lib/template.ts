export interface Machine {
  os?: string | undefined;
  difficulty?: string | undefined;
  released?: string | undefined;
  creators?: string[];
  avatar?: string | undefined;
}

/** "Two Million!" → "Two-Million". Keeps capitals, because the folder name is the URL. */
export const slugify = (title: string) => title.replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');

export function template(title: string, machine: Machine, today: Date, hasAvatar = false): string {
  const { os = 'linux', difficulty = 'easy', released, creators = [] } = machine;
  return `---
title: ${JSON.stringify(title)}
summary: "One line on what this writeup demonstrates. It appears in lists and link previews."
description: "Describe the whole attack path here. It appears folded at the top of the page."
date: ${today.toISOString().slice(0, 10)}
${released ? `released: ${released}\n` : ''}os: ${os}
difficulty: ${difficulty}
creators: ${JSON.stringify(creators)}
tags: []
${hasAvatar ? 'avatar: ./avatar.webp\n' : ''}draft: true
---

## Enumeration

\`\`\`text title="nmap.txt"
nmap -sCV -p- --min-rate 5000 <IP>
\`\`\`

## Foothold

## Privilege escalation

## Root
`;
}
