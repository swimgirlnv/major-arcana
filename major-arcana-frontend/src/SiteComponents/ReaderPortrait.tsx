import type { ReactNode } from 'react';
import type { ReaderKey } from '../readers';

// Small drawings in the site's colors. The CSS sets the outline.
const PORTRAITS: Record<ReaderKey, ReactNode> = {
  // A crescent moon with stars
  stargazer: (
    <>
      <path d="M62 14a36 36 0 1 0 24 52A30 30 0 0 1 62 14Z" fill="var(--gold)" />
      <path d="M38 52q5 5 10 0M44 68q9 5 15-3" fill="none" />
      <path d="m78 16 4 9 9 4-9 4-4 9-4-9-9-4 9-4Z" fill="var(--paper)" />
    </>
  ),
  // A bun, round glasses and a smile
  cosmicGrandma: (
    <>
      <circle cx="50" cy="17" r="12" fill="var(--paper)" />
      <path d="M18 58a32 32 0 0 1 64 0v8H18Z" fill="var(--paper)" />
      <path d="M26 54q24-24 48 0v10a24 24 0 0 1-48 0Z" fill="var(--peach)" />
      <circle cx="39" cy="58" r="9" fill="var(--cream)" />
      <circle cx="61" cy="58" r="9" fill="var(--cream)" />
      <path d="M48 58h4M39 58v.1M61 58v.1M41 75q9 8 18 0" fill="none" />
    </>
  ),
  // A speech bubble with a raised eyebrow
  bluntBestie: (
    <>
      <path d="M22 14h56a10 10 0 0 1 10 10v38a10 10 0 0 1-10 10H50L32 90V72H22a10 10 0 0 1-10-10V24a10 10 0 0 1 10-10Z" fill="var(--paper)" />
      <path d="M31 34h13M56 28l13-5M37 43v2M63 38v7M38 58q14 4 24-4" fill="none" />
    </>
  ),
  // A mirror ball
  discoOracle: (
    <>
      <path d="M50 2v18" fill="none" />
      <circle cx="50" cy="54" r="34" fill="var(--turquoise)" />
      <path d="M36 39h14V54H33ZM67 54h17q0 8-3 15H64Z" fill="var(--gold)" stroke="none" />
      <path d="M50 54h17l-3 15H50ZM19 39h17l-3 15H16Z" fill="var(--paper)" stroke="none" />
      <path d="M50 20v68M50 20c-23 14-23 54 0 68M50 20c23 14 23 54 0 68M19 39h62M16 54h68M19 69h62" fill="none" />
      <circle cx="50" cy="54" r="34" fill="none" />
    </>
  ),
};

function ReaderPortrait({ reader }: { reader: ReaderKey }) {
  return <svg className="reader-portrait" viewBox="0 0 100 100" aria-hidden="true">{PORTRAITS[reader]}</svg>;
}

export default ReaderPortrait;
