import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { auth } from '../../../firebase';
import { CARD_BACK, CARDS } from '../../cards';
import { friendProblem, listNames } from '../../friends';
import { getGroup, Group, GROUP_SPREADS, leaveGroup, positionsOf, readGroup, readingText, turnGroupCard } from '../../groups';
import { LINK_ORIGIN } from '../../links';
import { READERS } from '../../readers';
import ConfirmDelete from '../../SiteComponents/ConfirmDelete';
import PageHero from '../../SiteComponents/PageHero';
import ReadingsLeft from '../../SiteComponents/ReadingsLeft';
import { playSound } from '../../sounds';
import DrawnCardImage from '../Journal/DrawnCardImage';
import '../../SiteComponents/TarotCard.css';
import '../Journal/Journal.css';
import './Friends.css';

const CHECK_EVERY_MS = 5000;

function CopyLink({ id }: { id: string }) {
  const [note, setNote] = useState('');
  const copy = () => navigator.clipboard.writeText(`${LINK_ORIGIN}/friends/spread/${id}`).then(
    () => setNote('Copied!'),
    () => setNote("That didn't copy. You can copy this page's address instead."),
  );
  return (
    <>
      <button type="button" className="text-link" onClick={copy}>Copy the link for your friends</button>
      <span role="status">{note}</span>
    </>
  );
}

// A spread that friends do together, each from their own phone or all on one.
function GroupSpread() {
  const { id = '' } = useParams();
  const navigate = useNavigate();
  const uid = auth.currentUser?.uid;
  // Undefined while loading, null when it isn't there for this person.
  const [group, setGroup] = useState<Group | null>();
  const [failed, setFailed] = useState(false);
  const [turning, setTurning] = useState<number>();
  const [reading, setReading] = useState(false);
  const [problem, setProblem] = useState('');

  const load = useCallback(async () => {
    try {
      const found = await getGroup(id);
      // A check that started before a card was turned mustn't turn it back.
      setGroup((now) => (found && now?.id === found.id ? { ...found, cards: { ...now.cards, ...found.cards } } : found));
      setFailed(false);
    } catch (error) {
      console.error(error);
      setFailed(true);
    }
  }, [id]);

  useEffect(() => {
    setGroup(undefined);
    load();
  }, [load]);

  // Shows the cards that friends turn meanwhile.
  const isWaiting = Boolean(group && !group.reading);
  useEffect(() => {
    if (!isWaiting) return;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') load();
    }, CHECK_EVERY_MS);
    return () => clearInterval(timer);
  }, [isWaiting, load]);

  if (!group) {
    return (
      <div className="page">
        <PageHero className="fun" title="A Spread Together" cards={[21, 7, 8]} />
        <div className="page-body journal-message" aria-live="polite">
          {group === undefined && !failed && <p>Setting the table...</p>}
          {failed && (
            <>
              <p>This spread didn't load. Please try again.</p>
              <button type="button" className="groovy-button" onClick={load}>Try again</button>
            </>
          )}
          {group === null && <p>This spread isn't here. It may have been deleted, or it's for someone else.</p>}
          {group === null && <Link className="groovy-button" to="/friends">See your friends</Link>}
        </div>
      </div>
    );
  }

  const { title, card: picture } = GROUP_SPREADS[group.spread];
  const { people, cards, question, reader } = group;
  const positions = positionsOf(group);
  const isMine = group.by === uid;
  const starter = people.find((person) => person.uid === group.by)?.name ?? 'a friend';
  const allTurned = positions.every((_, i) => cards[i]);
  const waitingFor = people.filter((person, i) => !cards[i] && person.uid !== uid).map(({ name }) => name);

  const turn = async (position: number) => {
    setTurning(position);
    setProblem('');
    try {
      const card = await turnGroupCard(id, position);
      playSound('flip');
      setGroup((now) => now && { ...now, cards: { ...now.cards, [position]: card } });
    } catch (error) {
      console.error(error);
      setProblem(friendProblem(error));
    } finally {
      setTurning(undefined);
    }
  };

  const read = async () => {
    setReading(true);
    setProblem('');
    try {
      await readGroup(id);
      await load();
    } catch (error) {
      console.error(error);
      setProblem(friendProblem(error));
    } finally {
      setReading(false);
    }
  };

  return (
    <div className="page">
      <PageHero
        className="fun"
        title={title}
        cards={[picture, 6, 19]}
        before={<Link className="hero-back" to="/friends">Your friends</Link>}
      >
        <p>With {listNames(people.filter((person) => person.uid !== uid).map(({ name }) => name))}</p>
      </PageHero>
      <div className="page-body">
        {question && (
          <section className="journal-question">
            <h2>{isMine ? 'You' : starter} asked</h2>
            <p>{question}</p>
          </section>
        )}
        {!allTurned && (
          <div className="group-hint">
            <p>
              Turn your own card, and any of the group's.
              {waitingFor.length > 0 && isMine && ` Send the link to ${listNames(waitingFor)}, or turn theirs if you're all together.`}
            </p>
            <CopyLink id={id} />
          </div>
        )}
        <ol className="journal-cards card-row small group-cards">
          {positions.map((position, i) => {
            const card = cards[i];
            const owner = people[i];
            const canTurn = !owner || owner.uid === uid || isMine;
            return (
              <li key={i} className={owner?.uid === uid ? 'mine' : undefined}>
                <h2>{position}</h2>
                {card ? (
                  <>
                    <div className="group-card"><DrawnCardImage card={card} /></div>
                    {card.reversed && <span className="reversed-label">{CARDS[card.id].name}, reversed</span>}
                    <p>{card.reversed ? CARDS[card.id].reverse : CARDS[card.id].upright}</p>
                  </>
                ) : (
                  <>
                    <button
                      type="button"
                      disabled={!canTurn || turning !== undefined}
                      aria-label={canTurn ? `Turn over the card for: ${position}` : `Face down, for ${owner.name} to turn`}
                      onClick={() => turn(i)}
                    >
                      <img src={CARD_BACK} alt="" />
                    </button>
                    <p>
                      {turning === i && 'Turning...'}
                      {turning !== i && (canTurn ? 'Tap to turn' : `Waiting for ${owner.name}`)}
                    </p>
                  </>
                )}
              </li>
            );
          })}
        </ol>

        <section className="group-reading" aria-live="polite">
          {group.reading ? (
            <>
              <h2 className="section-title">{READERS[reader].name} says</h2>
              <p className="journal-panel">{readingText(group)}</p>
            </>
          ) : isMine ? (
            <>
              <button type="button" className="groovy-button" disabled={!allTurned || reading} onClick={read}>
                {reading ? `${READERS[reader].name} is looking at your cards...` : allTurned ? 'Get your reading!' : 'Turn every card to get your reading'}
              </button>
              <p>It uses one of your readings, and your friends see it for free.</p>
              <ReadingsLeft />
            </>
          ) : allTurned && <p>Every card is turned. {starter} can ask for the reading now, and it will show up here.</p>}
          {problem && <p role="alert">{problem}</p>}
        </section>

        <ConfirmDelete
          label={isMine ? 'Delete this spread' : 'Take this off my page'}
          question={isMine ? "Delete this spread? It will be gone for your friends too, and you can't get it back." : "Take this off your page? Your friends keep it, and you can't get it back."}
          onDelete={async () => { await leaveGroup(id); navigate('/friends', { replace: true }); }}
        />
      </div>
    </div>
  );
}

export default GroupSpread;
