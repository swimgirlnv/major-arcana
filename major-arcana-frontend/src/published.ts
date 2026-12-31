import { httpsCallable } from 'firebase/functions';
import { functions } from '../firebase';
import { CARDS } from './cards';
import type { Layout } from './mySpreads';
import type { SpreadInfo } from './spreads';

// Spreads that members published for everyone. backend/functions/src/published.ts
// keeps them.
export type PublishedSpread = Layout & {
  id: string;
  // Who made it, or "" when they'd rather not say.
  by: string;
  mine: boolean;
  // True for whoever made it and for the owner of the site.
  canRemove: boolean;
};

const callList = httpsCallable<{ id?: string; mine?: true }, { spreads: PublishedSpread[] }>(functions, 'listPublished');
const callPublish = httpsCallable<Layout & { showsName: boolean }, { id: string }>(functions, 'publishSpread');
const callUnpublish = httpsCallable<{ id: string }, void>(functions, 'unpublishSpread');

export const listPublished = async () => (await callList({})).data.spreads;
export const listMyPublished = async () => (await callList({ mine: true })).data.spreads;

// null when there is no such spread, or it was taken down.
export const getPublished = async (id: string): Promise<PublishedSpread | null> =>
  (await callList({ id })).data.spreads[0] ?? null;

export async function publishSpread(layout: Layout, showsName: boolean): Promise<string> {
  return (await callPublish({ ...layout, showsName })).data.id;
}

export async function unpublishSpread(id: string): Promise<void> {
  await callUnpublish({ id });
}

export const publishedPath = (id: string) => `/spreads/made/${id}`;

const MAX_ABOUT_LENGTH = 90;

// Always gives a spread the same painted card.
export const cardFor = (text: string) =>
  [...text].reduce((sum, letter) => (sum * 31 + letter.codePointAt(0)!) % 9973, 7) % CARDS.length;

// What a tile needs to show it beside the site's own spreads.
export function toSpreadInfo({ id, name, positions, by }: PublishedSpread): SpreadInfo {
  const about = positions.join(', ');
  return {
    key: `made-${id}`,
    path: publishedPath(id).slice(1),
    card: cardFor(id),
    title: name,
    tile: about.length > MAX_ABOUT_LENGTH ? `${about.slice(0, MAX_ABOUT_LENGTH).trimEnd()}...` : about,
    description: by && `Made by ${by}`,
    positions,
  };
}
