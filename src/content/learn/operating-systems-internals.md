---
slug: "operating-systems-internals"
title: "Operating systems"
level: "advanced"
summary: "What an operating system kernel does: processes and threads, scheduling, virtual memory, system calls, signals and file descriptors, with Linux examples you can run."
minutes: 14
technologies: ["linux-kernel", "systemd", "glibc", "musl", "bash", "freebsd"]
glossary: []
further_reading: [{"title":"fork(2) manual page","url":"https://man7.org/linux/man-pages/man2/fork.2.html"},{"title":"mmap(2) manual page","url":"https://man7.org/linux/man-pages/man2/mmap.2.html"},{"title":"signal(7) manual page","url":"https://man7.org/linux/man-pages/man7/signal.7.html"}]
order: 15
---

## The job of a kernel

An operating system kernel sits between programs and hardware. It does three broad jobs:

- **Multiplex** scarce hardware (CPU time, memory, disks, network cards) among many programs.
- **Isolate** programs from each other so one cannot read or corrupt another.
- **Abstract** hardware into simpler interfaces: files, processes, sockets.

To enforce isolation, the CPU offers privilege levels. Kernel code runs in a privileged mode; ordinary programs run in user mode and cannot touch devices or other programs' memory directly. When a program needs something, it makes a system call, a controlled entry into the kernel.

```text
 user mode      program --> libc wrapper (open, read, write) --
 ------------------------------------------------------------ | syscall instruction
 kernel mode    syscall table --> file system / scheduler / memory manager / drivers
 ------------------------------------------------------------
 hardware       CPU, RAM, disk, network
```

C libraries such as glibc and musl provide the wrappers that most programs call. On Linux you can watch the boundary directly:

```bash
strace -c ls /tmp        # count system calls made by ls
strace -e trace=openat cat /etc/hostname
```

## Processes and threads

A process is a running program with its own address space and resources. A thread is a unit of execution inside a process; threads of one process share its memory. Linux describes both with a task structure, and the difference is largely what they share.

On Unix-like systems new processes are created with `fork`. The Linux manual says `fork()` creates a new process by duplicating the calling process, and that the child and parent run in separate memory spaces. Linux implements this with copy-on-write pages, so the cost is mainly duplicating the page tables and creating a task structure rather than copying all memory. The child usually calls `exec` to replace itself with a new program. That fork-then-exec pair is how a shell starts commands.

```c
#include <unistd.h>
#include <sys/wait.h>
int main(void) {
    pid_t pid = fork();
    if (pid == 0) {                 /* child */
        execlp("echo", "echo", "hello from child", (char *)0);
        _exit(127);                 /* only reached if exec failed */
    }
    waitpid(pid, 0, 0);             /* parent waits */
    return 0;
}
```

If a parent never waits for a finished child, the child remains as a zombie entry holding its exit status until the parent collects it.

## Scheduling

There are usually more runnable tasks than CPU cores. The scheduler decides which task runs and for how long. Goals conflict: interactive programs want quick response, batch jobs want throughput, and everything wants fairness. A timer interrupt returns control to the kernel at intervals so a running task can be preempted. Linux's default scheduler for ordinary tasks has changed over the years, so consult the kernel documentation for the version you run rather than assuming a specific algorithm. Tools such as `nice` adjust priority, and cgroups (control groups) can cap CPU use for groups of processes, which containers rely on.

## Virtual memory

Each process sees its own virtual address space. The CPU's memory management unit translates virtual addresses to physical frames using page tables the kernel maintains. Benefits:

- **Isolation:** a process cannot name another's memory.
- **Overcommit and paging:** pages not in RAM can live on disk (swap) or be backed by a file.
- **Sharing:** the same physical page, such as a shared library, can be mapped into many processes.
- **Lazy allocation:** pages are assigned when first touched, producing a page fault the kernel resolves.

The `mmap` call is the general mechanism. Per its manual page it creates a new mapping in the virtual address space of the calling process, either backed by a file or anonymous. Allocators such as `malloc` use it for large requests, and loaders use it to map executables and libraries.

```bash
cat /proc/self/maps | head      # the current process's mappings
free -h                         # RAM and swap summary
```

When memory runs out, Linux may invoke an out-of-memory killer that terminates a process; the exact policy is configurable and version dependent.

## Files and file descriptors

Unix treats many resources as files. A file descriptor is a small integer per process that refers to an open file, pipe, socket or device. Descriptors 0, 1 and 2 conventionally mean standard input, output and error, which is what shell redirection (`>`, `|`) rewires. Because sockets and pipes share the interface, `read` and `write` work on them too. Kernel features such as epoll let one thread watch many descriptors, the basis of event-driven servers.

## Signals

A signal is a small asynchronous notification sent to a process. The signal(7) manual lists the standard set, including `SIGTERM` (request termination, can be handled), `SIGKILL` (cannot be caught or ignored) and `SIGPIPE` (write to a pipe with no reader). A well-behaved service handles `SIGTERM` by finishing in-flight work and exiting, which is how orchestrators stop it gracefully before resorting to `SIGKILL`.

```bash
sleep 300 &
kill -TERM $!     # polite request
kill -KILL $!     # cannot be handled
```

## Interprocess communication

Processes cooperate through pipes, Unix domain sockets, shared memory, signals, files and network sockets. Shared memory is fastest but needs synchronisation (mutexes, semaphores) to avoid races. Message passing through pipes and sockets is slower but simpler to reason about.

## Kernels and system software

Linux is a monolithic kernel: file systems, drivers and networking run in kernel space, with loadable modules adding drivers at runtime. Other designs push services into user space (microkernels). The init system, such as systemd on many distributions, is the first user-space process; it starts and supervises services. Process supervision, logging and cgroup management are its main roles.

## Related technologies

The Linux kernel and FreeBSD are two Unix-like kernels with different heritage and licensing. glibc and musl are C libraries; Bash is a common shell; systemd is a widely used init system. Container runtimes build on kernel features (namespaces and cgroups) rather than adding a new kernel.

## Sources

- fork(2): https://man7.org/linux/man-pages/man2/fork.2.html
- mmap(2): https://man7.org/linux/man-pages/man2/mmap.2.html
- signal(7): https://man7.org/linux/man-pages/man7/signal.7.html
