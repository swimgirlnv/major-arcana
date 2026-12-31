import { CSSProperties, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { auth } from '../../../firebase';
import { CARD_BACK } from '../../cards';
import { FriendList, friendProblem, listNames, manageFriends, MAX_PICKED } from '../../friends';
import { Group, GROUP_SPREADS, listGroups, positionsOf } from '../../groups';
import { formatDate } from '../../journal';
import { getName } from '../../profile';
import PageHero from '../../SiteComponents/PageHero';
import DrawnCardImage from '../Journal/DrawnCardImage';
import FriendCard from './FriendCard';
import MakeFriendLink from './MakeFriendLink';
import '../Journal/Journal.css';
import '../Invites/Invites.css';
import '../Astrology/Astrology.css';
import './Friends.css';

// What the person can do in a group spread now.
function groupStatus(group: Group): string {
  const uid = auth.currentUser?.uid;
  const mine = group.people.findIndex((person) => person.uid === uid);
  if (group.reading) return 'The reading is in';
  if (!group.cards[mine]) return 'Your card is waiting';
  const left = positionsOf(group).filter((_, i) => !group.cards[i]).length;
  if (left > 0) return `${left} ${left === 1 ? 'card' : 'cards'} still to turn`;
  return group.by === uid ? 'Ready for its reading' : 'Waiting for the reading';
}

function GroupTile({ group }: { group: Group }) {
  const others = group.people.filter(({ uid }) => uid !== auth.currentUser?.uid);
  const count = positionsOf(group).length;
  return (
    <Link className="tile journal-tile" to={`/friends/spread/${group.id}`}>
      <div className="tile-art" style={{ '--cards': count } as CSSProperties}>
        {Array.from({ length: count }, (_, i) => (
          group.cards[i] ? <DrawnCardImage key={i} card={group.cards[i]} /> : <img key={i} src={CARD_BACK} alt="" />
        ))}
      </div>
      <div className="tile-text">
        <h3>{GROUP_SPREADS[group.spread].title}</h3>
        <time dateTime={group.createdAt.toISOString()}>{formatDate(group.createdAt)}</time>
        <p>With {listNames(others.map(({ name }) => name))}</p>
        <p className="group-status">{groupStatus(group)}</p>
      </div>
    </Link>
  );
}

function Friends() {
  const navigate = useNavigate();
  // The name of someone they just added.
  const added = useLocation().state?.added as string | undefined;
  const [list, setList] = useState<FriendList>();
  const [groups, setGroups] = useState<Group[]>();
  const [ownName, setOwnName] = useState('');
  const [picked, setPicked] = useState<string[]>([]);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');
  const [problem, setProblem] = useState('');

  const load = async () => {
    setStatus('loading');
    try {
      const [friends, spreads, name] = await Promise.all([manageFriends({ action: 'get' }), listGroups(), getName()]);
      setList(friends);
      setGroups(spreads);
      setOwnName(name);
      setStatus('ready');
    } catch (error) {
      console.error(error);
      setStatus('failed');
    }
  };

  useEffect(() => {
    load();
  }, []);

  const change = async (request: Parameters<typeof manageFriends>[0]) => {
    setProblem('');
    try {
      const next = await manageFriends(request);
      setList(next);
      setPicked((uids) => uids.filter((uid) => next.friends.some((friend) => friend.uid === uid)));
    } catch (error) {
      console.error(error);
      setProblem(friendProblem(error));
    }
  };

  const friends = list?.friends ?? [];
  const pickedNames = friends.filter(({ uid }) => picked.includes(uid)).map(({ name }) => name);

  return (
    <div className="page">
      <PageHero className="love" title="Your Friends" cards={[6, 19, 3]}>
        <p>Pick a friend or a few. See how your stars match, or do a spread where everyone turns a card.</p>
      </PageHero>
      <div className="page-body">
        <div className="journal-message friends-message" aria-live="polite">
          {status === 'loading' && <p>Calling your friends...</p>}
          {status === 'failed' && (
            <>
              <p>Your friends didn't load. Please try again.</p>
              <button type="button" className="groovy-button" onClick={load}>Try again</button>
            </>
          )}
          {status === 'ready' && added && <p><b>You and {added} are friends now!</b></p>}
        </div>

        {friends.length > 0 && (
          <section>
            <h2 className="section-title">Who's in?</h2>
            <ul className="friend-list">
              {friends.map((friend) => (
                <FriendCard
                  key={friend.uid}
                  friend={friend}
                  isPicked={picked.includes(friend.uid)}
                  isFull={picked.length >= MAX_PICKED}
                  onPick={() => setPicked((uids) => (
                    uids.includes(friend.uid) ? uids.filter((uid) => uid !== friend.uid) : [...uids, friend.uid]
                  ))}
                  onShare={(sharesStars) => change({ action: 'share', friend: friend.uid, sharesStars })}
                  onRemove={() => change({ action: 'remove', friend: friend.uid })}
                />
              ))}
            </ul>
            <p role="alert" className="friends-problem">{problem}</p>
            <div className="friend-choices">
              <p role="status">
                {picked.length === 0 ? `Pick up to ${MAX_PICKED} friends.` : `You and ${listNames(pickedNames)}`}
              </p>
              <button type="button" className="groovy-button" disabled={!picked.length} onClick={() => navigate(`/friends/match/${picked.join(',')}`)}>
                Check compatibility
              </button>
              <button type="button" className="groovy-button" disabled={!picked.length} onClick={() => navigate(`/friends/new/${picked.join(',')}`)}>
                Do a spread together
              </button>
            </div>
          </section>
        )}

        {groups && groups.length > 0 && (
          <section className="friends-section">
            <h2 className="section-title">Spreads with friends</h2>
            <div className="journal-grid">
              {groups.map((group) => <GroupTile key={group.id} group={group} />)}
            </div>
          </section>
        )}

        {list && status === 'ready' && (
          <MakeFriendLink ownName={ownName} onOwnName={setOwnName} links={list.links} onList={setList} />
        )}
      </div>
    </div>
  );
}

export default Friends;
