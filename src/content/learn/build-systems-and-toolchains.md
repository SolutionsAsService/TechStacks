---
slug: "build-systems-and-toolchains"
title: "Build systems and toolchains"
level: "intermediate"
summary: "How build systems turn a dependency graph into compiler commands, why incremental builds work, and where generators like CMake, Meson, Ninja, Make and Cargo fit beside GCC, Clang and LLVM."
minutes: 16
technologies: ["make", "ninja", "meson", "cmake", "gcc", "clang", "cargo", "llvm"]
glossary: []
further_reading: [{"title":"GNU Make manual","url":"https://www.gnu.org/software/make/manual/make.html"},{"title":"The Ninja build system manual","url":"https://ninja-build.org/manual.html"},{"title":"CMake: About CMake","url":"https://cmake.org/overview/"},{"title":"The Cargo Book","url":"https://doc.rust-lang.org/cargo/"},{"title":"Clang: Features and Goals","url":"https://clang.llvm.org/features.html"},{"title":"GCC: Invoking GCC","url":"https://gcc.gnu.org/onlinedocs/gcc/Invoking-GCC.html"}]
order: 31
---

## What a build system actually decides

Compiling one file is a single command. Building a program is a bookkeeping problem: which outputs are stale, which commands regenerate them, in what order, and with which flags. The GNU Make manual states the job plainly: make automatically determines which pieces of a large program need to be recompiled and issues the commands to recompile them. It also notes that make is not limited to programs: it can describe any task where some files must be updated from others whenever the others change.

The bookkeeping model is a directed graph. Nodes are files (targets and prerequisites) and edges are rules with a recipe. A target is out of date when a prerequisite is newer or the target is missing, so the build system runs only the recipes on the paths that changed. That is an incremental build. The Ninja manual describes Ninja as relying on simple dependencies between file timestamps, with a design goal of very fast incremental builds even for large projects.

The recipe usually calls a compiler. The GCC manual says invoking GCC normally does preprocessing, compilation, assembly and linking, and that "overall options" let you stop that sequence early. So a typical rule asks the compiler for an object file only, and a final rule links the objects into an executable. The Clang home page describes a GCC-compatible `clang` driver and an MSVC-compatible `clang-cl` driver; the Clang features page explains that Clang's `libcodegen` lowers the AST to LLVM IR for optimization and code generation. LLVM's documentation index describes a compiler infrastructure supporting industrial-strength compilers and specialized JIT applications. Compiler choice and build-system choice are therefore separate decisions, as long as the drivers accept the flags your rules generate.

## A dependency graph

```
  main.c      util.c      util.h
     |           |        /   |
     |           |       /    |  header changes invalidate
     |           |      /     |  both object files
  [gcc -c]   [clang -c]      |
     |           |           |
   main.o      util.o        |
      \         /            |
       [link step]           |
            |               |
          app               |
```

The important, easily forgotten edge is the header. If `main.o` is recorded as depending only on `main.c`, editing `util.h` will leave `main.o` stale while the build claims success. The GNU Make manual has a section on generating prerequisites automatically, and the Ninja manual documents `depfile` handling for C/C++ header dependencies plus `dyndep` for dependencies discovered during the build. Both mechanisms exist so the compiler, which actually reads the includes, can report the discovered files back to the build system.

## Two rules, concretely

A minimal Makefile uses tabs before recipe lines:

```make
CC = gcc
CFLAGS = -Wall

app: main.o util.o
	$(CC) $(CFLAGS) -o app main.o util.o

main.o: main.c util.h
	$(CC) $(CFLAGS) -c main.c -o main.o

util.o: util.c util.h
	$(CC) $(CFLAGS) -c util.c -o util.o
```

The Ninja manual gives this equivalent-shaped example, where a `rule` names a command and a `build` statement declares outputs derived from inputs:

```ninja
cflags = -Wall
rule cc
  command = gcc $cflags -c $in -o $out
build foo.o: cc foo.c
```

Here `$in` expands to the input files and `$out` to the outputs. Running the build is a separate command; the Ninja manual shows `ninja -C build -j 20` as an example of changing directory and setting the number of parallel jobs. Ninja files are normally generated, not hand-written: the manual says that where other build systems are high-level languages, Ninja aims to be an assembler, with almost no built-in rules, and that decisions about compiler flags or debug versus release belong in the program that generates the `.ninja` files. The GNU Make manual, by contrast, documents suffix and implicit rules, and Ninja's own comparison names suffix rules, functions and built-in rules as features that Make's human-written language has and Ninja mostly pushes into the generator.

## Generators and executors

Once a project has several platforms, options and dependencies, writing the graph by hand becomes the wrong level of abstraction. CMake calls itself an open source, cross-platform family of tools designed to build, test and package software, controlled through simple configuration files and used with the native build environment. The CMake overview says it can generate a native build environment, supports multiple builds from a single source tree, and supports static and dynamic library builds. That "multiple builds from a single source tree" is the out-of-source build idea: configure one build directory for a debug configuration and another for a release configuration, both reading the same sources.

Meson sits at the same generator level. Its quick guide says Ninja is only needed if you use the Ninja backend, lists `python3 ninja-build meson` as an install command, and points to `meson --help` and the user manual. So a common shape is Meson (or CMake) deciding what the build means and Ninja executing the resulting graph quickly.

Cargo bundles both sides for one language. The Cargo Book calls Cargo the Rust package manager: it downloads a package's dependencies, compiles packages, makes distributable packages and uploads them. The first-steps guide shows `cargo new hello_world`, a generated `Cargo.toml` containing the metadata Cargo needs to compile the package, and `cargo build` or `cargo run` to compile and run it. Dependency resolution, compilation and packaging are one tool's job, which is why a Rust project rarely needs a separate generator.

## The toolchain underneath

The GCC home page lists front ends for C, C++, Objective-C, Objective-C++, Fortran, Ada, Go, D, Modula-2, COBOL, Rust and Algol 68, plus libraries for those languages, and describes regular releases intended to work on a variety of native and cross targets. The GCC manual notes that C++ programs should be invoked as `g++`. Clang's features page lists fast compilation and low memory use, expressive diagnostics, GCC compatibility and a library-based architecture as goals, with libraries for parsing, ASTs, semantic analysis and code generation. That library-based design is why source-analysis tools, formatters and IDEs can embed the front end rather than shell out to a compiler and parse its output.

A toolchain also includes the assembler, linker, standard library, debugger and package manager that surround the compiler. Treat all of them as build inputs: when the compiler version or a header in the sysroot changes, a timestamp-only build may not notice, because the stale output's prerequisites did not change. Clean builds and explicit dependency declarations are the honest remedy; do not assume an incremental build proves anything that a clean build would not.

## Choosing a level

Match the tool to the decisions you actually need to make. A handful of files and one compiler are well served by a short Makefile. A cross-platform C or C++ project with options, tests and packaging benefits from a generator that can emit Ninja or native build files, and the Ninja manual's "assembler" framing explains why the generator should own those decisions. A Rust project starts with Cargo. GCC and Clang are alternatives inside any of those graphs; the Clang features page shows optimization and code generation taking place after the front end lowers the AST to LLVM IR. Avoid mixing two generators for the same build directory, and keep generated files out of the source tree so incremental builds stay understandable.

## Related technologies

GNU Make and Ninja are the build executors; CMake and Meson generate build descriptions; Cargo handles a Rust package end to end. GCC and Clang compile the sources, and LLVM provides the compiler infrastructure behind Clang. Together they form the toolchain that a build system coordinates rather than replaces.

## Sources

- https://www.gnu.org/software/make/manual/make.html
- https://ninja-build.org/manual.html
- https://cmake.org/overview/
- https://mesonbuild.com/Quick-guide.html
- https://doc.rust-lang.org/cargo/
- https://doc.rust-lang.org/cargo/getting-started/first-steps.html
- https://gcc.gnu.org/
- https://gcc.gnu.org/onlinedocs/gcc/Invoking-GCC.html
- https://clang.llvm.org/
- https://clang.llvm.org/features.html
- https://llvm.org/docs/
