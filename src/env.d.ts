/// <reference types="astro/client" />

// Starlight exposes built-in template overrides as Vite virtual modules.
// Declare their component shape for TypeScript when referenced in overrides.
declare module "virtual:starlight/components/*" {
  import type { AstroComponentFactory } from "astro/runtime/server/index.js";

  const component: AstroComponentFactory;
  export default component;
}
