import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import ConfirmDelete from '../../SiteComponents/ConfirmDelete';
import PageHero from '../../SiteComponents/PageHero';
import { cardFor, getPublished, PublishedSpread, unpublishSpread } from '../../published';
import CustomDeal from './CustomDeal';
import '../Journal/Journal.css';
import './BuildSpread.css';

const BACK = <Link className="hero-back" to="/spreads#made">Spreads made by members</Link>;

// The page of a spread that a member published.
function MadeSpread() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  // undefined while loading, null when there is no such spread.
  const [spread, setSpread] = useState<PublishedSpread | null>();
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let current = true;
    setSpread(undefined);
    setFailed(false);
    getPublished(id)
      .then((found) => current && setSpread(found))
      .catch((error) => {
        console.error(error);
        if (current) setFailed(true);
      });
    return () => {
      current = false;
    };
  }, [id]);

  if (!spread) {
    return (
      <div className="page">
        <PageHero className="build" title={spread === null ? 'This spread is gone' : 'A homemade spread'} cards={[1, 3, 4]} before={BACK} />
        <div className="page-body">
          <div className="journal-message" aria-live="polite">
            {failed && <p>This spread didn't load. Please refresh the page to try again.</p>}
            {!failed && spread === undefined && <p>Finding the spread...</p>}
            {spread === null && <p>It may have been taken down. <Link className="text-link" to="/spreads">Find another spread</Link></p>}
          </div>
        </div>
      </div>
    );
  }

  const { name, positions, by, mine, canRemove } = spread;
  return (
    <CustomDeal
      key={id}
      layout={spread}
      cards={[cardFor(id), (cardFor(id) + 7) % 22]}
      before={BACK}
      about={(
        <p>
          {positions.length} {positions.length === 1 ? 'card' : 'cards'}, made by {mine ? 'you' : by || 'a member'}.{' '}
          <Link className="text-link" to="/build?cards=mine" state={{ open: { name, positions } }}>I pulled my own cards for this</Link>
        </p>
      )}
    >
      {canRemove && (
        <div className="take-down">
          <ConfirmDelete
            label={mine ? 'Take your spread down' : 'Take this spread down'}
            question={`Take "${name}" down? Nobody will be able to find it anymore. Readings that people saved will stay.`}
            confirm="Yes, take it down"
            onDelete={async () => {
              await unpublishSpread(id);
              navigate('/spreads#made', { replace: true });
            }}
          />
        </div>
      )}
    </CustomDeal>
  );
}

export default MadeSpread;
