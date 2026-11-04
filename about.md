---
layout: template
title: About
description: oxbyte, a cybersecurity blog with HackTheBox writeups and security research
permalink: /about/
---

# About

```shell
$ whoami
oxbyte
$ cat about.txt
HackTheBox writeups, CTF solutions, and security research.
Offensive security: pentesting, red team, active directory.
All machines are retired before publication.
```
{:filename="terminal"}

This blog covers HackTheBox machine writeups, Sherlock forensics challenges, CTF solutions, and offensive security research.

## What you will find here

Each writeup walks through a full exploitation chain on a retired HackTheBox machine, from initial enumeration to root. The goal is to show how each step leads to the next, not to drop a spoiler and move on. Where a technique applies beyond the specific box, the writeup explains why it works, not just which command to run.

Topics covered include web application exploitation, Active Directory attacks, privilege escalation on Linux and Windows, and the kind of CVE research that shows up in real engagements, such as the font parsing vulnerabilities covered in the VariaType writeup.

## Scope and ethics

Every machine covered here is retired. Nothing is published about an active HackTheBox box, and nothing here targets a system outside of a lab environment the author was authorized to test. This blog does not cover techniques for attacking systems you do not own or have permission to test.

## Who writes this

oxbyte is a security researcher focused on offensive security: penetration testing, red team work, and Active Directory. Writeups are the author's own notes, cleaned up and explained in enough depth to be useful to someone working through the same box or learning the underlying technique.

## Follow or get in touch

Find the code and more at [GitHub](https://github.com/oxbyte0), or connect on [LinkedIn](https://linkedin.com/skomron). An RSS feed is available at [/feed.xml](/feed.xml) for readers who want new writeups without checking back manually.
