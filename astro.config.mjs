// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import { satteri } from "@astrojs/markdown-satteri";
import { siteConfig } from "./src/config/site.ts";
import { createContentHastPlugin } from "./src/utils/markdown-hast-plugins.ts";

export default defineConfig({
  markdown: {
    processor: satteri({
      features: { definitionList: true },
      hastPlugins: [createContentHastPlugin()],
    }),
  },
  integrations: [
    starlight({
      title: siteConfig.name,
      description: siteConfig.description,
      tableOfContents: { minHeadingLevel: 2, maxHeadingLevel: 3 },
      social: siteConfig.sourceUrl
        ? [
            {
              icon: "github",
              label: "Source repository",
              href: siteConfig.sourceUrl,
            },
          ]
        : [],
      sidebar: [
        {
          label: "Knowledge Base",
          items: [
            {
              label: "Backend Engineering",
              items: [
                {
                  autogenerate: {
                    directory: "knowledge-base/backend-engineering",
                  },
                },
              ],
            },
          ],
        },
        {
          label: "Learning Tracks",
          items: [{ autogenerate: { directory: "learning-tracks" } }],
        },
        {
          label: "Sessions",
          items: [{ autogenerate: { directory: "sessions" } }],
        },
        {
          label: "Notes",
          items: [{ autogenerate: { directory: "notes" } }],
        },
        {
          label: "Practical Exercises",
          items: [{ autogenerate: { directory: "exercises" } }],
        },
        {
          label: "Contributing",
          items: [{ autogenerate: { directory: "contributing" } }],
        },
        {
          label: "Starter Examples",
          collapsed: true,
          items: [
            { label: "Example Guide", slug: "guides/example" },
            { label: "Example Reference", slug: "reference/example" },
          ],
        },
      ],
      components: {
        Header: "./src/components/starlight/Header.astro",
        Hero: "./src/components/starlight/Hero.astro",
        SiteTitle: "./src/components/starlight/SiteTitle.astro",
        PageTitle: "./src/components/starlight/PageTitle.astro",
        PageFrame: "./src/components/starlight/PageFrame.astro",
        TwoColumnContent: "./src/components/starlight/TwoColumnContent.astro",
        PageSidebar: "./src/components/starlight/PageSidebar.astro",
        Pagination: "./src/components/starlight/Pagination.astro",
        Footer: "./src/components/starlight/Footer.astro",
      },
      customCss: [
        "./src/styles/tokens.css",
        "./src/styles/typography.css",
        "./src/styles/global.css",
        "./src/styles/layout.css",
        "./src/styles/components.css",
        "./src/styles/content.css",
        "./src/styles/home.css",
      ],
      head: [
        {
          tag: "link",
          attrs: { rel: "preconnect", href: "https://fonts.googleapis.com" },
        },
        {
          tag: "link",
          attrs: {
            rel: "preconnect",
            href: "https://fonts.gstatic.com",
            crossorigin: "",
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "stylesheet",
            href: "https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Manrope:wght@600;700&display=swap",
          },
        },
      ],
    }),
  ],
});
