---
slug: "introduction-to-linux"
title: "Introduction to Linux"
level: "beginner"
summary: "What Linux is (a kernel, plus distributions built around it), how files, permissions, processes and packages work, and the shell commands to explore them."
minutes: 11
technologies: ["linux-kernel", "debian", "ubuntu", "bash", "systemd"]
glossary: []
further_reading: [{"title":"The Linux kernel documentation","url":"https://www.kernel.org/doc/html/latest/"},{"title":"The Linux kernel: README (admin guide)","url":"https://www.kernel.org/doc/html/latest/admin-guide/README.html"},{"title":"Linux (Wikipedia)","url":"https://en.wikipedia.org/wiki/Linux"}]
order: 4
---

## Kernel and distribution

Strictly, **Linux** is a kernel: the core of an operating system that manages the processor, memory, devices and processes, as described in the kernel's own documentation. What most people install is a **distribution**: the kernel combined with system libraries, a service manager, a shell, command-line tools and a package manager. Debian, Ubuntu, Fedora and Alpine Linux are distributions; they share a kernel family but differ in packaging, release policy and defaults. Many of the userland tools come from the GNU project, which is why some people write "GNU/Linux". Wikipedia's article on Linux covers this naming and the history.

This matters in practice. A tutorial for one distribution may name a different package manager or file path for another, so check which one you have:

```bash
cat /etc/os-release   # distribution name and version
uname -r              # running kernel release
```

## Everything is a file (mostly)

Linux presents many resources through the file system: ordinary files, directories, devices under `/dev` and kernel information under `/proc` and `/sys`. There is a single tree starting at `/`, with other disks **mounted** at points within it. Common directories follow the Filesystem Hierarchy Standard, which most distributions broadly observe:

```
/            root of the tree
|-- bin, usr  programs and libraries
|-- etc       system-wide configuration (text files)
|-- home      users' personal files
|-- var       changing data: logs, caches, spools
|-- tmp       temporary files
`-- proc, sys, dev   views of the kernel and devices
```

Configuration is largely plain text in `/etc`, which is why it can be read, diffed and kept in version control.

## The shell

A **shell** reads commands and runs programs. Bash is a widely used one. A command is a program name followed by options and arguments.

```bash
pwd                    # print current directory
ls -l /etc | head      # list files, long format, first ten lines
cd ~/projects          # change directory
grep -r "listen" /etc/nginx   # search text recursively
cat notes.txt | wc -l  # count lines using a pipe
```

The **pipe** `|` connects one program's output to another's input, and `>` redirects output to a file. Small tools that do one thing and combine through text streams is a long-standing Unix style, and a good deal of the shell's power comes from it. Use `man ls` for the manual page of a command, and `--help` for a short summary.

## Users and permissions

Linux is multi-user. Each file has an owner, a group and permission bits for read, write and execute for owner, group and others.

```bash
$ ls -l script.sh
-rwxr-xr-- 1 alice dev 220 Jan 5 10:00 script.sh
```

Here the owner can read, write and execute, the group can read and execute, and others can only read. Change with `chmod 750 script.sh` (octal) or `chmod g-w file`, and ownership with `chown`. The **root** user bypasses most checks, so day-to-day work should use a normal account and `sudo` for individual administrative commands. Mandatory access control systems such as SELinux add further policy, but the basic owner/group/other model is where to start.

## Processes

A running program is a **process** with an ID. The kernel schedules processes onto CPUs and gives each its own virtual memory.

```bash
ps aux | head          # snapshot of processes
top                    # live view (q to quit)
kill 1234              # ask process 1234 to terminate (SIGTERM)
```

Programs communicate with the kernel through system calls and with each other through pipes, sockets and signals. A process started by another is its child; the first process the kernel starts is the parent of the rest, and on most modern distributions that is a service manager such as systemd.

## Services and logs

Long-running programs (a web server, a database) are **services**. On systemd-based distributions you manage them with `systemctl`:

```bash
systemctl status nginx
sudo systemctl restart nginx
journalctl -u nginx --since "1 hour ago"
```

Not every distribution uses systemd: Alpine Linux, for example, is understood to use a different init system by default (not verified here), so check before copying commands. Logs are either in `/var/log` as text files or in the systemd journal.

## Installing software

Distributions ship software in **packages** managed by a tool that resolves dependencies and verifies signatures:

```bash
sudo apt update && sudo apt install nginx   # Debian, Ubuntu
sudo dnf install nginx                      # Fedora
```

Prefer your distribution's repositories where possible: updates and security fixes then arrive through one mechanism. Downloading and running an unknown script as root is risky; read what you run.

## Why servers use Linux

Linux is widely used for servers, containers and cloud images. Reasons commonly given include that it is free to use, scriptable, available on many hardware platforms and well supported by server software. I have not verified a current market share figure, so this lesson gives none. Containers rely on the host kernel's isolation features, which is one reason Linux knowledge carries over to Docker and Kubernetes.

## A short practice sequence

1. Open a terminal and run `pwd`, `ls`, `cd /etc`.
2. Create a directory and file: `mkdir demo && echo hello > demo/a.txt`.
3. View permissions with `ls -l demo`; make the file read-only with `chmod 444 demo/a.txt`; try to overwrite it.
4. Find the five largest entries in `/var`: `du -a /var 2>/dev/null | sort -n -r | head -n 5`.
5. Look up `man chmod` and read the examples.

## Related technologies

The Linux kernel is the core; Debian and Ubuntu are common distributions, Bash is a common shell, and systemd is the service manager on many distributions. The operating systems group on this site lists more.

## Sources

- https://www.kernel.org/doc/html/latest/
- https://www.kernel.org/doc/html/latest/admin-guide/README.html
- https://en.wikipedia.org/wiki/Linux
