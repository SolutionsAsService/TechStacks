---
slug: "how-computers-work"
title: "How computers work"
level: "beginner"
summary: "A first tour of the machine under every stack: processor, memory, storage, the operating system and how a program becomes running instructions."
minutes: 9
technologies: ["linux-kernel", "c", "windows", "macos"]
glossary: []
further_reading: [{"title":"Von Neumann architecture (Wikipedia)","url":"https://en.wikipedia.org/wiki/Von_Neumann_architecture"},{"title":"Central processing unit (Wikipedia)","url":"https://en.wikipedia.org/wiki/Central_processing_unit"},{"title":"The Linux kernel documentation","url":"https://www.kernel.org/doc/html/latest/"}]
order: 1
---

## The machine in one picture

Every technology on this site, from a web framework to a database, eventually runs as instructions executed by a processor. Knowing the few parts of a computer and how they cooperate makes the rest of the stack easier to reason about.

A general-purpose computer has four kinds of parts:

- A **processor** (CPU) that executes instructions.
- **Memory** (RAM) that holds the instructions and data currently in use.
- **Storage** (disk or flash) that keeps data when the power is off.
- **Input and output devices**: network cards, displays, keyboards.

Most modern computers follow the stored-program idea usually associated with the von Neumann architecture: the program is itself data kept in memory, and the processor repeatedly fetches an instruction, decodes it and executes it. Wikipedia's article on the architecture describes this design and its history, and is a good place to read more.

```
        +-----------------------------+
        |           CPU               |
        |  control unit | ALU | regs  |
        +--------------+--------------+
                       |  bus
        +--------------+--------------+
        |         Main memory         |
        |   instructions  +  data     |
        +--------------+--------------+
                       |
          +------------+------------+
          | Storage | Network | I/O |
          +-------------------------+
```

## The fetch, decode, execute cycle

The processor contains a handful of very fast storage slots called **registers**, an arithmetic and logic unit (ALU) that does the calculation, and a control unit that sequences the work. A special register, the program counter, holds the address of the next instruction. Each cycle:

1. **Fetch** the instruction at that address from memory.
2. **Decode** it to see which operation and which operands it names.
3. **Execute** it: add two registers, load a value from memory, jump to another address.
4. Update the program counter and repeat.

Real processors overlap these steps (pipelining), keep recently used memory in small fast caches, and may contain several cores. Those are optimisations of the same basic loop. How much faster a cache is than main memory depends on the hardware, so treat any single figure you read as specific to one machine.

## Machine code and programs

The instructions a processor understands are its **instruction set**, written as numbers called machine code. Different processor families (for example x86-64 and Arm) have different instruction sets, which is why a compiled program for one does not run on the other without translation.

People rarely write machine code. They write source code in a language such as C, and a **compiler** translates it into machine code for a target instruction set. Other languages run through an **interpreter** or a **virtual machine** that executes a lower-level form of the program instead. The compiler lesson later in this series covers the stages in detail.

## Memory is addresses

Main memory is a very long list of numbered byte slots. A pointer or address is simply an index into that list. Programs keep several kinds of data there: the code itself, global values, a **stack** for function calls and local variables, and a **heap** for data whose size or lifetime is only known at run time. Many classic bugs are about this layout: reading beyond a buffer, using memory after releasing it, or running out of stack.

Memory loses its contents when power is lost. Storage does not, but it is much slower to reach, so programs load what they need into memory and write results back out. Databases are largely a discipline for doing that safely and efficiently.

## What the operating system adds

If every program talked to the hardware directly, two programs would overwrite each other's memory and fight over the disk. The **operating system kernel** sits between programs and hardware. It does several jobs:

- **Process management**: run many programs by switching the CPU between them (scheduling).
- **Memory management**: give each process its own **virtual address space**, so one process cannot read another's memory by accident.
- **Device drivers and file systems**: present disks and network cards through a uniform interface.
- **System calls**: the controlled doorway a program uses to ask the kernel to do something privileged, such as open a file or send data.

You can watch system calls on Linux with `strace` (a separate tool, usually installed from your distribution's packages):

```bash
strace -e trace=openat,read,write cat /etc/hostname
```

Each line shows `cat` asking the kernel to open, read and write. The program never touches the disk itself.

The processor supports this with privilege levels. Kernel code runs in a privileged mode; ordinary programs run in a restricted mode and must use system calls to cross over. The Linux kernel, Windows and macOS all take this general approach, though their internals differ considerably.

## From keystroke to running program

When you type `./hello` in a shell, roughly this happens:

```
shell  --fork/exec-->  kernel loads the executable file from storage
kernel --maps-->       code and data into a new virtual address space
kernel --schedules-->  CPU starts at the program's entry point
program --syscall-->   write("hello") to the terminal
program --exit-->      kernel releases memory, closes files
```

The executable file is mostly a header plus machine code and data. A C program is turned into such a file by a compiler and linker, for instance with `cc hello.c -o hello`.

## Why this matters for the rest of the stack

- A **web server** is a program that asks the kernel for network connections and files.
- A **container** is still an ordinary process on the host kernel, with extra isolation applied by that kernel. A **virtual machine** instead emulates or virtualises a whole computer, including its own kernel.
- **Performance** problems usually reduce to one of four resources: CPU time, memory, storage speed or network. Learning to ask which one is the bottleneck is most of the skill.
- **Portability** is about instruction sets and operating system interfaces. Higher-level languages hide both, at some cost.

## Related technologies

The [Linux kernel](/technology/linux-kernel), Microsoft Windows and macOS are the operating systems you will meet most often. The C language is the traditional language of kernels and of much systems software, which makes it a useful way to see how programs relate to memory and system calls.

## Sources

- https://en.wikipedia.org/wiki/Von_Neumann_architecture
- https://en.wikipedia.org/wiki/Central_processing_unit
- https://www.kernel.org/doc/html/latest/
