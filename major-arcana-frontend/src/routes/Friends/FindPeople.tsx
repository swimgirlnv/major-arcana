import { FormEvent, useState } from 'react';
import { findPeople, FriendList, friendProblem, manageFriends, Person } from '../../friends';
import { MAX_NAME_LENGTH } from '../../profile';
import PersonRow from './PersonRow';

type Props = {
  list: FriendList;
  // False when it didn't work.
  onChange: (request: Parameters<typeof manageFriends>[0]) => Promise<boolean>;
};

const joined = (time: number) => `Joined ${new Date(time).toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}`;

// Finds other people on the site and sends them friend requests.
function FindPeople({ list, onChange }: Props) {
  const [name, setName] = useState('');
  const [found, setFound] = useState<{ name: string; people: Person[] }>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setBusy(true);
    setProblem('');
    try {
      setFound({ name: name.trim(), people: await findPeople(name.trim()) });
    } catch (error) {
      console.error(error);
      setFound(undefined);
      setProblem(friendProblem(error));
    } finally {
      setBusy(false);
    }
  };

  const change = async (request: Parameters<typeof onChange>[0]) => {
    setBusy(true);
    await onChange(request);
    setBusy(false);
  };

  // The list is newer than the search.
  const stateOf = ({ uid }: Person): Person['state'] => {
    if (list.friends.some((friend) => friend.uid === uid)) return 'friends';
    if (list.received.some((person) => person.uid === uid)) return 'received';
    return list.sent.some((person) => person.uid === uid) ? 'sent' : 'none';
  };

  return (
    <section className="invite-panel friend-find">
      <h2>Find people</h2>
      <form className="friend-search" role="search" onSubmit={handleSubmit}>
        <div className="friend-field">
          <label htmlFor="find-name">Who are you looking for?</label>
          <input
            id="find-name"
            type="search"
            required
            minLength={2}
            maxLength={MAX_NAME_LENGTH}
            autoComplete="off"
            placeholder="Their name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>
        <button className="groovy-button" disabled={busy}>Search</button>
      </form>
      <p role="alert">{problem}</p>
      <div aria-live="polite">
        {found && found.people.length === 0 && (
          <p>Nobody called "{found.name}" turned up. They may go by another name here, or keep themselves out of searches. You can send them a link instead.</p>
        )}
        {found && found.people.length > 0 && (
          <ul>
            {found.people.map((person) => {
              const { uid, name: their } = person;
              const state = stateOf(person);
              return (
                <PersonRow key={uid} name={their} note={joined(person.since)}>
                  {state === 'friends' && <span>Already friends</span>}
                  {state === 'sent' && <span>Request sent</span>}
                  {(state === 'none' || state === 'received') && (
                    <button
                      type="button"
                      className="groovy-button"
                      disabled={busy}
                      aria-label={state === 'none' ? `Add ${their}` : `Accept ${their}`}
                      onClick={() => change({ action: state === 'none' ? 'request' : 'accept', friend: uid })}
                    >
                      {state === 'none' ? 'Add friend' : 'Accept'}
                    </button>
                  )}
                </PersonRow>
              );
            })}
          </ul>
        )}
      </div>
      {list.sent.length > 0 && (
        <div>
          <h3>Waiting for a yes</h3>
          <ul>
            {list.sent.map(({ uid, name: their }) => (
              <PersonRow key={uid} name={their}>
                <button type="button" className="text-link" disabled={busy} aria-label={`Cancel the request to ${their}`} onClick={() => change({ action: 'cancel', friend: uid })}>Cancel</button>
              </PersonRow>
            ))}
          </ul>
        </div>
      )}
      <div>
        <label className="stars-check">
          <input type="checkbox" checked={list.findable} disabled={busy} onChange={(event) => change({ action: 'findable', findable: event.target.checked })} />
          Let people find me by name
        </label>
        <p className="friend-fine-print">They see your name and when you joined. Never your email, birthday or signs.</p>
      </div>
    </section>
  );
}

export default FindPeople;
