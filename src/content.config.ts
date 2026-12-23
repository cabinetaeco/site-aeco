import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

// Champs texte tolérants : le CMS peut omettre un champ vide ou écrire un nombre.
const txt = z.coerce.string().optional().default('');

const references = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/references' }),
  schema: z.object({
    titre: z.string(),
    programme: txt,
    categorie: z.string(),
    lieu: txt,
    maitreOuvrage: txt,
    architecte: txt,
    surface: txt,
    montant: txt,
    mission: txt,
    performance: txt,
    annee: txt,
    image: z.string(),
    galerie: z.array(z.string()).nullish().transform((v) => v ?? []),
    aLaUne: z.boolean().optional().default(false),
    ordre: z.coerce.number().optional().default(999),
  }),
});

const actualites = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/actualites' }),
  schema: z.object({
    titre: z.string(),
    date: z.coerce.date(),
    categorie: txt,
    image: txt,
    extrait: txt,
  }),
});

const offres = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/offres' }),
  schema: z.object({
    titre: z.string(),
    lieu: txt,
    contrat: txt,
    date: z.coerce.date(),
    resume: txt,
    publiee: z.boolean().optional().default(true),
  }),
});

export const collections = { references, actualites, offres };
