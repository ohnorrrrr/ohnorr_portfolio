import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Tolerate empty strings or nulls emitted by visual CMS forms on optional fields
const optionalUrl = () =>
  z.preprocess(
    (v) => (v === '' || v === null ? undefined : v),
    z.string().url().optional(),
  );

const optionalNumber = () =>
  z.preprocess(
    (v) => (v === '' || v === null ? undefined : v),
    z.number().optional(),
  );

const slideItemSchema = (image: () => z.ZodTypeAny) =>
  z.object({
    src: image(),
    alt: z.string(),
    caption: z.string().optional(),
  });

const galleryGroupSchema = (image: () => z.ZodTypeAny) =>
  z.object({
    id: z.string(),
    eyebrow: z.string().optional(),
    title: z.string(),
    description: z.string().optional(),
    columns: z.union([z.literal(2), z.literal(3), z.literal(4)]).default(2),
    max_tile_width: optionalNumber(),
    slides: z.array(slideItemSchema(image)),
  });

const spreadItemSchema = (image: () => z.ZodTypeAny) =>
  z.object({
    src: image(),
    alt: z.string(),
    caption: z.string().optional(),
    layout: z.enum(['half', 'full']).default('half'),
  });

const work = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/work' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      summary: z.string(),
      discipline_label: z.string(),
      categories: z.array(z.enum(['featured', 'product', 'brand'])),
      featured_order: optionalNumber(),
      product_order: optionalNumber(),
      brand_order: optionalNumber(),
      year: z.string(),
      role: z.string(),
      timeline: z.string(),
      scope: z.string(),
      tools: z.string(),
      behance_url: optionalUrl(),
      client_url: optionalUrl(),
      instagram_url: optionalUrl(),
      is_flagship_hybrid: z.boolean().optional(),
      frameless: z.boolean().optional(),
      showcase_layout: z.enum(['deck', 'gallery']).default('deck'),
      tldr: z.string(),
      cover: image(),
      cover_alt: z.string(),
      overview: z.string(),
      problem: z.string(),
      approach: z.string(),
      outcome: z.string(),
      highlights: z.array(z.string()).optional(),
      color_palette: z
        .array(
          z.object({
            name: z.string(),
            hex: z.string(),
            role: z.string().optional(),
          }),
        )
        .optional(),
      typography_notes: z
        .array(
          z.object({
            family: z.string(),
            role: z.string(),
            note: z.string(),
          }),
        )
        .optional(),
      slides: z.array(slideItemSchema(image)).default([]),
      gallery_groups: z.array(galleryGroupSchema(image)).optional(),
      brand_section: z
        .object({
          summary: z.string(),
          slides: z.array(slideItemSchema(image)).default([]),
          groups: z.array(galleryGroupSchema(image)).optional(),
        })
        .optional(),
      ui_section: z
        .object({
          summary: z.string(),
          slides: z.array(slideItemSchema(image)),
        })
        .optional(),
    }),
});

const visuals = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/visuals' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      deliverable: z.string(),
      deliverables_detail: z.string().optional(),
      project_tag: z.string().optional(),
      section: z.enum(['client_commercial', 'editorial_concept']),
      order: z.number(),
      year: z.string(),
      client: z.string(),
      summary: z.string(),
      cover: image(),
      cover_alt: z.string(),
      spreads: z.array(spreadItemSchema(image)).default([]),
      archive_toggle_label: z.string().optional(),
      archive_spreads: z.array(slideItemSchema(image)).optional(),
      spread_groups: z
        .array(
          z.object({
            id: z.string(),
            eyebrow: z.string().optional(),
            title: z.string(),
            description: z.string().optional(),
            layout_mode: z.enum(['grid', 'deck']).default('grid'),
            collapsible: z.boolean().default(false),
            toggle_label: z.string().optional(),
            items: z.array(spreadItemSchema(image)),
            collapsible_label: z.string().optional(),
            collapsible_items: z.array(spreadItemSchema(image)).optional(),
          }),
        )
        .optional(),
    }),
});

const archive = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/archive' }),
  schema: ({ image }) =>
    z.object({
      title: z.string(),
      category: z.enum(['Flyer', 'Cover Art', 'Study']),
      year: z.string(),
      order: z.number(),
      note: z.string(),
      image: image(),
      alt: z.string(),
    }),
});

export const collections = { work, visuals, archive };
