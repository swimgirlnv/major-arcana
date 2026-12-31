import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'

type LinkPreview = { title: string; description: string; picture: string; alt: string }

// What chat apps such as Messages show under a link. They read only the page the
// server sends, without running the site, so each kind of link needs a page of
// its own. backend/firebase.json says which addresses get which page. The part
// of a link after the # never reaches the server, so these can't name
// the spread or the friend.
// scripts/share-pictures.mjs draws the pictures. When one changes, give its file
// a new name, because chat apps remember the old picture.
const LINK_PREVIEWS: Record<string, LinkPreview> = {
  'index.html': {
    title: 'Major Arcana',
    description: 'Groovy tarot readings, birth charts and a card of the day.',
    picture: 'share-home.jpg',
    alt: 'The Major Arcana logo between The Moon and The Sun',
  },
  'join.html': {
    title: "You're invited to Major Arcana",
    description: 'Bring a question, shuffle the deck and pick your cards.',
    picture: 'share-invite.jpg',
    alt: 'The Lovers, The Fool and The Sun rising out of wavy stripes',
  },
  'build.html': {
    title: 'A friend shared a tarot spread with you',
    description: 'Open it to see what each card stands for, then try it yourself.',
    picture: 'share-spread.jpg',
    alt: 'Five tarot cards in a row, two of them face up',
  },
  'friend.html': {
    title: 'You have a friend request',
    description: 'Say yes to do spreads together and see how your stars match.',
    picture: 'share-friend.jpg',
    alt: 'The Sun and The Moon leaning on each other above wavy stripes',
  },
  'group.html': {
    title: 'Your card is waiting in a group spread',
    description: 'Your friends saved you a spot. Open it and turn over your card.',
    picture: 'share-group.jpg',
    alt: 'The Chariot, The World and Strength around a card that is still face down',
  },
}

function fillPreview(html: string, { title, description, picture, alt }: LinkPreview): string {
  return html
    .replace('%SHARE_TITLE%', title)
    .replace('%SHARE_DESCRIPTION%', description)
    .replace('%SHARE_PICTURE%', picture)
    .replace('%SHARE_ALT%', alt)
}

// Saves a copy of the finished page for each kind of link.
const linkPreviews = (): Plugin[] => [
  {
    name: 'link-previews-dev',
    apply: 'serve',
    transformIndexHtml: (html) => fillPreview(html, LINK_PREVIEWS['index.html']),
  },
  {
    name: 'link-previews',
    apply: 'build',
    enforce: 'post',
    generateBundle: {
      order: 'post',
      handler(_, bundle) {
        const page = bundle['index.html']
        if (page?.type !== 'asset') throw new Error('No index.html to add link previews to')
        const html = String(page.source)
        for (const [fileName, preview] of Object.entries(LINK_PREVIEWS)) {
          const source = fillPreview(html, preview)
          if (fileName === 'index.html') page.source = source
          else this.emitFile({ type: 'asset', fileName, source })
        }
      },
    },
  },
]

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), linkPreviews()],
  build: {
    rollupOptions: {
      output: {
        // Packages change less often than the site, so browsers can keep them
        // through an update. The star chart maths loads only when it's needed.
        manualChunks: (id) => (
          id.includes('/node_modules/') && !id.includes('/astronomy-engine/') ? 'packages' : undefined
        ),
      },
    },
  },
})
