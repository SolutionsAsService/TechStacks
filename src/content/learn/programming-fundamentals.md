---
slug: "programming-fundamentals"
title: "Programming fundamentals"
level: "beginner"
summary: "Values, variables, control flow, functions and data structures, shown in Python and JavaScript, plus how code is run and how types and errors work."
minutes: 11
technologies: ["python", "javascript", "typescript", "go"]
glossary: []
further_reading: [{"title":"The Python Tutorial: An Informal Introduction","url":"https://docs.python.org/3/tutorial/introduction.html"},{"title":"MDN: What is JavaScript?","url":"https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript"}]
order: 2
---

## What a program is

A program is a precise description of a computation. Whatever the language, the same few ideas recur: **values**, **names** for values, **decisions**, **repetition** and **reusable units** (functions). Learn them in one language and you can read most others. This lesson shows each idea in Python and JavaScript, two languages whose official documentation is widely used for learning.

## Values and types

A value has a **type** that determines what you can do with it. Both languages have numbers, text strings, booleans and collections.

```python
count = 3            # integer
price = 4.5          # floating-point number
name = "Ada"         # string
ready = True         # boolean
items = [1, 2, 3]    # list
```

```javascript
const count = 3;        // number
const name = "Ada";     // string
const ready = true;     // boolean
const items = [1, 2, 3];// array
```

A **variable** is a name bound to a value. In Python you assign with `=`. JavaScript uses `const` for a binding that is not reassigned and `let` for one that is.

Languages differ in when types are checked. Python and JavaScript are **dynamically typed**: a variable can be rebound to a value of another type, and many type errors only appear when the code runs. Go and Rust are **statically typed**: the compiler checks types before the program runs. TypeScript adds a static type checker on top of JavaScript and then removes the annotations when producing plain JavaScript. Static typing catches some mistakes earlier; dynamic typing can be quicker to write. Neither is better in general.

## Decisions and loops

Programs choose between paths with conditions and repeat work with loops.

```python
for n in range(1, 6):
    if n % 2 == 0:
        print(n, "is even")
    else:
        print(n, "is odd")
```

```javascript
for (let n = 1; n <= 5; n++) {
  console.log(n, n % 2 === 0 ? "is even" : "is odd");
}
```

Python marks blocks by indentation, which is part of its syntax; JavaScript uses braces. The `%` operator gives the remainder after division.

## Functions

A function packages a computation behind a name, takes **parameters** and returns a **result**. Small functions with clear inputs and outputs are the main tool for keeping programs understandable.

```python
def average(numbers):
    return sum(numbers) / len(numbers)

print(average([2, 4, 9]))   # 5.0
```

```javascript
function average(numbers) {
  return numbers.reduce((a, b) => a + b, 0) / numbers.length;
}
console.log(average([2, 4, 9])); // 5
```

Note the edge case both versions share: an empty list divides by zero. In Python this raises an error; in JavaScript it yields `NaN` (not a number). Deciding what should happen for unusual inputs is part of the job.

## Data structures

Choosing how to hold data often decides how simple the code is.

- A **list or array** keeps ordered items accessed by position.
- A **dictionary, map or object** keeps values accessed by key.
- A **set** keeps unique items and answers "is this present?" quickly.

```python
ages = {"ada": 36, "linus": 28}
ages["grace"] = 85
for who, age in ages.items():
    print(who, age)
```

The Python tutorial linked below introduces lists and dictionaries in a similar way. The ages above are made-up example values, not facts about the people named.

## Scope and state

A name is only visible in part of the program, its **scope**. A variable created inside a function is normally not visible outside it. Keeping state local, and passing data in and out through parameters and return values, makes code easier to test and to change. Shared **mutable state** (data many parts can change) is a common source of bugs, and later becomes a central problem in concurrent and distributed programs.

## Errors

Things go wrong: a file is missing, input is malformed. Languages offer **exceptions** (Python's `try`/`except`, JavaScript's `try`/`catch`) or, as in Go, errors returned as ordinary values that the caller must check.

```python
try:
    value = int("12x")
except ValueError:
    value = 0
```

Handle errors where you can do something sensible about them, and let the rest propagate with enough information to diagnose.

## How code runs

Python source is normally compiled to bytecode and executed by an interpreter; JavaScript runs in an engine inside a browser or in a runtime such as Node.js. Go and C are compiled ahead of time to machine code. These are implementation approaches rather than properties of the languages themselves, and several languages have more than one implementation. Whether a language is "compiled" or "interpreted" says less than people assume.

Run the Python examples with `python3 file.py` and the JavaScript ones with `node file.js` (or in a browser console).

## Habits worth building early

1. **Read error messages** from top to bottom; the cause is often named.
2. **Make small changes** and run the code after each.
3. **Name things for what they mean**, not how they are stored.
4. **Write down an example** of input and expected output before writing the function.
5. **Use version control** such as Git from the first day.

## Related technologies

[Python](/technology/python) and [JavaScript](/technology/javascript) are the examples above. TypeScript adds static types to JavaScript, and Go is a statically typed compiled language often used for servers. The stack pages on this site show which languages tend to be paired with which frameworks.

## Sources

- https://docs.python.org/3/tutorial/introduction.html
- https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript
