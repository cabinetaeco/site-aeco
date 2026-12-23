import { getCollection } from 'astro:content';

export const fmtDate = (d: Date) =>
  d.toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Paris' });

export async function getReferences() {
  const all = await getCollection('references');
  return all
    .sort((a, b) => a.data.ordre - b.data.ordre || a.data.titre.localeCompare(b.data.titre, 'fr'))
    .map((e) => ({ slug: e.id, ...e.data, entry: e }));
}

export async function getActualites() {
  const all = await getCollection('actualites');
  return all
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
    .map((e) => ({ slug: e.id, ...e.data, entry: e }));
}

export async function getOffres() {
  const all = await getCollection('offres', (e) => e.data.publiee);
  return all
    .sort((a, b) => b.data.date.getTime() - a.data.date.getTime())
    .map((e) => ({ slug: e.id, ...e.data, entry: e }));
}
