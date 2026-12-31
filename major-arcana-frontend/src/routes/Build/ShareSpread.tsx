import { useState } from 'react';
import { Layout, shareLink } from '../../mySpreads';

type Props = {
  layout: Layout;
  className: string;
}

// A button that shares a link to a spread, or copies it where the browser has
// no share menu.
function ShareSpread({ layout, className }: Props) {
  // The link that was copied, or that the person has to copy themself.
  const [copied, setCopied] = useState('');
  const [manual, setManual] = useState('');
  const link = shareLink(layout);

  const share = async () => {
    setCopied('');
    setManual('');
    if (navigator.share) {
      try {
        await navigator.share({ title: layout.name || 'A tarot spread', url: link });
        return;
      } catch (error) {
        // The person closed the share menu.
        if ((error as Error).name === 'AbortError') return;
        console.error(error);
      }
    }
    try {
      await navigator.clipboard.writeText(link);
      setCopied(link);
    } catch (error) {
      console.error(error);
      setManual(link);
    }
  };

  return (
    <>
      <button type="button" className={className} aria-label={layout.name ? `Share ${layout.name}` : undefined} onClick={share}>
        Share
      </button>
      <span className="share-result" role="status">
        {/* An edited spread needs a new link. */}
        {copied === link && 'Link copied! Send it to a friend.'}
        {manual === link && (
          <>
            Copy this link to share it:
            <input readOnly aria-label="Link to this spread" value={link} onFocus={(event) => event.target.select()} />
          </>
        )}
      </span>
    </>
  );
}

export default ShareSpread;
