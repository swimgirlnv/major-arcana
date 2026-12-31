import type { ReaderKey } from '../readers';

// To give a reader a painted portrait, save it as src/assets/readers/<key>.webp,
// such as stargazer.webp: 1200 by 900 pixels, with the face in the middle.
// Until then the reader has a band of the site's wavy stripes.
const PORTRAITS = import.meta.glob<string>('../assets/readers/*.webp', { eager: true, import: 'default' });

function ReaderPortrait({ reader }: { reader: ReaderKey }) {
  const portrait = PORTRAITS[`../assets/readers/${reader}.webp`];

  return portrait
    ? <img className="reader-portrait" src={portrait} alt="" />
    : <span className="reader-portrait stripes" />;
}

export default ReaderPortrait;
