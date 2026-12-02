---
slug: "frontend-architecture"
title: "Frontend architecture"
level: "intermediate"
summary: "How browser applications are organised: components, state, rendering strategies (client, server, static), build tooling and the trade-offs between them."
minutes: 11
technologies: ["react", "svelte", "vue", "nextjs", "vite", "typescript"]
glossary: []
further_reading: [{"title":"React: Thinking in React","url":"https://react.dev/learn/thinking-in-react"},{"title":"MDN: Critical rendering path","url":"https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path"},{"title":"MDN: What is JavaScript?","url":"https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript"}]
order: 6
---

## What the frontend is

The frontend is the code that runs in or is delivered to the user's browser: HTML for structure, CSS for presentation and JavaScript for behaviour. A small site can be a few static files. A larger application needs structure for the same reason any program does: so that many people can change it without breaking each other's work.

## Components

Most modern frameworks organise the interface as a tree of **components**: reusable pieces combining markup, style and logic, each taking inputs (often called props) and producing part of the page. React's guide "Thinking in React" shows the method: draw the interface, split it into a component hierarchy, build a static version, then decide what state is needed.

```
App
|-- Header
|-- ProductList
|   |-- ProductRow  (xN)
|   `-- FilterBar
`-- Footer
```

Vue, Svelte, Angular and SolidJS use the same idea with different syntax and different update mechanisms. React and Vue track changes with a virtual representation of the DOM, whereas Svelte compiles components to code that updates the DOM directly; consult each project's documentation for the current details, which have changed over versions.

## State

**State** is data that changes over time and affects what is shown. Useful distinctions:

- **Local state**: owned by one component, such as whether a menu is open.
- **Shared state**: needed by several distant components, such as the signed-in user.
- **Server state**: data fetched from an API, which can be stale and may fail to load.
- **URL state**: which page, filters and selection are encoded in the address so links and the back button work.

A common rule is to keep state as close as possible to where it is used and lift it up only when needed. Keeping one source of truth, and deriving other values from it rather than copying them, prevents the interface from disagreeing with itself.

## Where rendering happens

The central architectural choice is where HTML is produced.

| Strategy | HTML produced | Typical trade-off |
|---|---|---|
| Static generation | At build time | Fast to serve and cache; content is as fresh as the last build |
| Server-side rendering | On each request | Fresh content and early HTML; needs a server |
| Client-side rendering | In the browser | Rich interaction; blank until JavaScript loads and runs |
| Hybrid | Mixed per route | Flexible; more concepts to understand |

Meta-frameworks such as Next.js, Nuxt, SvelteKit, Remix and Astro let a project choose per page. A related technique, **hydration**, sends server-produced HTML and then attaches JavaScript so it becomes interactive. Which strategy is faster depends on the page, the network and the device, so measure on realistic conditions rather than assuming.

## The build step

Browsers run JavaScript, CSS and HTML, but developers prefer to write TypeScript, modules, component files and modern syntax. A **build tool** transforms the source into files the browser understands: it compiles, **bundles** modules together, minifies and splits code. Vite, webpack, Rollup and esbuild are examples. A minimal Vite project is created and run with:

```bash
npm create vite@latest my-app
cd my-app
npm install
npm run dev     # development server
npm run build   # production output
```

Bundlers also let you split code so that a page loads only what it needs. The cost is configuration and another thing that can break.

## Styling

Options include plain CSS, preprocessors such as Sass, utility-first CSS such as Tailwind CSS, and component-scoped styles built into some frameworks. The architectural point is **consistency**: shared design tokens (colours, spacing, type sizes) and a small set of components stop every screen from becoming a one-off. Headless component libraries such as Radix UI supply behaviour and accessibility while leaving appearance to you.

## Talking to the backend

The frontend fetches data from a server, typically over HTTP returning JSON:

```javascript
const res = await fetch("/api/products?limit=10");
if (!res.ok) throw new Error(`HTTP ${res.status}`);
const products = await res.json();
```

Handle three states for every request: loading, success and failure. Real networks are slow and flaky, and an interface that shows nothing when a request fails is a bug.

## Quality concerns

- **Accessibility**: use semantic elements (`button`, `nav`, headings), label form fields, and support keyboard use. Many accessibility problems come from replacing native elements with generic ones.
- **Performance**: the browser's rendering sequence (parse, style, layout, paint) means large scripts and blocking resources delay the first paint. MDN's critical rendering path page is a good primer.
- **Security**: never trust data inserted into the page; frameworks escape text by default, but inserting raw HTML defeats that. Secrets must never be shipped to the browser.
- **Testing**: unit tests for logic, component tests for behaviour, and a few end-to-end tests for key flows.

## Choosing sensibly

A mostly static content site rarely needs a heavy client framework; a highly interactive tool may. Starting with the simplest approach that meets requirements, and adding machinery when a real need appears, is a common and defensible heuristic, not a law. The comparison pages on this site, such as React versus Svelte, set out differences without naming a winner.

## Related technologies

React, Vue and Svelte are component frameworks; Next.js is a React-based meta-framework; Vite is a build tool; TypeScript adds static types to JavaScript source. The frontend group lists more.

## Sources

- https://react.dev/learn/thinking-in-react
- https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/Critical_rendering_path
- https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/What_is_JavaScript
