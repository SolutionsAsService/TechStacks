---
slug: "compiler-architecture"
title: "Compiler architecture"
level: "advanced"
summary: "How compilers are built: lexing, parsing, syntax trees, semantic analysis, intermediate representations, optimization and code generation, plus interpreters and JITs."
minutes: 12
technologies: ["c", "rust", "go", "typescript", "babel", "swc", "esbuild"]
glossary: []
further_reading: [{"title":"Crafting Interpreters: A Map of the Territory","url":"https://craftinginterpreters.com/a-map-of-the-territory.html"},{"title":"LLVM Language Reference Manual","url":"https://llvm.org/docs/LangRef.html"}]
order: 18
---

## What a compiler does

A compiler translates a program from one language to another, usually from a high-level source language to a lower-level target such as machine code, bytecode or another language. The translation must preserve meaning. Around that core idea sit many designs: ahead-of-time compilers produce an executable before the program runs; interpreters execute the program directly or via bytecode; just-in-time compilers compile at run time using information gathered while running.

The same pipeline shape appears in tools that do not produce machine code at all: TypeScript's compiler, Babel, SWC and esbuild all parse source, transform a tree and print source again. Such tools are often called transpilers.

## The classic pipeline

Robert Nystrom's "A Map of the Territory" describes a language implementation as a climb up one side of a mountain and down the other. The stages, in that order:

```text
 source text
    | scanning (lexing)
    v
 tokens
    | parsing
    v
 syntax tree (AST)
    | semantic analysis (names, types)
    v
 annotated tree
    | lowering
    v
 intermediate representation (IR)
    | optimization
    v
 optimized IR
    | code generation
    v
 machine code / bytecode
```

### Scanning

The scanner (lexer) takes the stream of characters and groups them into tokens, the smallest meaningful units: identifiers, numbers, operators, keywords. Whitespace and comments are usually discarded here. For `let x = 40 + 2;` the tokens are `let`, `x`, `=`, `40`, `+`, `2`, `;`.

### Parsing

The parser consumes tokens and builds a tree according to a grammar, reporting syntax errors. Operator precedence appears here: `1 + 2 * 3` becomes a tree where `*` binds tighter.

```text
        +
       / \
      1   *
         / \
        2   3
```

Common parsing techniques include recursive descent (hand-written, flexible, popular in production compilers) and generated parsers from grammar descriptions. The result is an abstract syntax tree (AST) that drops punctuation irrelevant to meaning.

### Semantic analysis

Next the compiler works out what the program means. It resolves each name to its declaration through scopes, checks types, and rejects programs that parse yet make no sense, such as adding a number to a function. Rust's borrow checking and TypeScript's type checking are examples of analyses of this kind. The output is the tree annotated with information, or a separate table.

### Intermediate representation

Compilers translate the tree into one or more intermediate representations that are easier to analyse and transform than source. The benefit is reuse: with a shared IR, N source languages and M target machines need about N plus M components rather than N times M. LLVM is the best-known example of a shared IR; its reference manual describes a typed, low-level IR in static single assignment (SSA) form, where each value is defined exactly once, which simplifies many analyses. Rust and Clang are generally described as using LLVM, while Go has its own back end, so it is not universal (these project facts were not checked against their documentation for this lesson).

A tiny fragment of LLVM IR looks like this:

```llvm
define i32 @add(i32 %a, i32 %b) {
entry:
  %sum = add i32 %a, %b
  ret i32 %sum
}
```

You can generate such output yourself, for instance with `clang -S -emit-llvm -O0 add.c -o add.ll`.

### Optimization

Nystrom puts it this way: once the compiler understands the program, it is free to swap it for a different program with the same meaning that runs more efficiently. Typical transformations:

- **Constant folding:** replace `60 * 60` with `3600`.
- **Dead code elimination:** remove code whose result is never used.
- **Inlining:** replace a call with the callee's body, enabling further optimization.
- **Loop optimizations:** hoist invariant computation, unroll or vectorize.
- **Register allocation:** decide which values live in CPU registers.

Optimization is constrained by the language's rules. In C, undefined behavior lets the compiler assume it never happens, which enables optimizations and also explains why bugs such as signed overflow can yield surprising results.

### Code generation

The back end maps IR to the target instruction set, choosing instructions, laying out the stack and emitting an object file. A linker combines object files and libraries into an executable, resolving symbols. Some languages skip native code and emit bytecode for a virtual machine instead.

## Interpreters, bytecode and JITs

A tree-walking interpreter evaluates the AST directly: simple, slower. A bytecode interpreter first compiles to a compact instruction set and runs it in a loop. A JIT compiler observes hot code while running and compiles it to machine code, possibly re-optimizing based on observed types. JavaScript engines in browsers and runtimes use techniques of this kind; their exact designs differ and change, so consult each engine's own documentation.

## Errors and tooling

Good compilers invest heavily in diagnostics: source locations, recovery after the first error, and suggestions. The same front end often powers editors, which need incremental parsing and a language server to offer completion and navigation. This is why modern compilers expose their stages as libraries.

## Try it

```bash
# see each stage with a C compiler (GCC or Clang)
gcc -E hello.c -o hello.i      # preprocess
gcc -S hello.c -o hello.s      # compile to assembly
gcc -c hello.s -o hello.o      # assemble
gcc hello.o -o hello           # link
```

## Related technologies

C, Rust and Go are compiled languages with different compilers. TypeScript, Babel, SWC and esbuild transform JavaScript-family source code; they implement the front half of the pipeline and print source rather than machine code.

## Sources

- Robert Nystrom, "A Map of the Territory", Crafting Interpreters: https://craftinginterpreters.com/a-map-of-the-territory.html
- LLVM Language Reference Manual: https://llvm.org/docs/LangRef.html
