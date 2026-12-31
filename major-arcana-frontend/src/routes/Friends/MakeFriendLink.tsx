import { FormEvent, useState } from 'react';
import { FriendList, friendLink, friendProblem, manageFriends, MAX_LINK_NAME_LENGTH } from '../../friends';
import { saveName } from '../../profile';
import InviteLink from '../Invites/InviteLink';
import NameField from './NameField';

const day = (time: number) => new Date(time).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });

type Props = {
  // "" when they haven't said.
  ownName: string;
  onOwnName: (name: string) => void;
  links: FriendList['links'];
  onList: (list: FriendList) => void;
};

// Makes a link for each new friend, and lists the ones nobody has used.
function MakeFriendLink({ ownName, onOwnName, links, onList }: Props) {
  const [name, setName] = useState('');
  const [friend, setFriend] = useState('');
  const [sharesStars, setSharesStars] = useState(false);
  const [newCode, setNewCode] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState('');

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!friend.trim()) return;
    setBusy(true);
    setProblem('');
    try {
      if (!ownName) {
        await saveName(name.trim());
        onOwnName(name.trim());
      }
      const list = await manageFriends({ action: 'link', name: friend.trim(), sharesStars });
      onList(list);
      setNewCode(list.links[0]?.code);
      setFriend('');
      setSharesStars(false);
    } catch (error) {
      console.error(error);
      setProblem(friendProblem(error));
    } finally {
      setBusy(false);
    }
  };

  const turnOff = async (code: string) => {
    try {
      onList(await manageFriends({ action: 'off', code }));
    } catch (error) {
      console.error(error);
      setProblem(friendProblem(error));
    }
  };

  return (
    <section className="invite-panel friend-add">
      <h2>Add a friend</h2>
      <p>Make a link and send it to them. You're friends as soon as they open it and say yes. They need an account here first.</p>
      <form className="friend-form" onSubmit={handleSubmit}>
        {!ownName && <NameField name={name} onChange={setName} />}
        <div className="friend-field">
          <label htmlFor="friend-name">Who's it for?</label>
          <input
            id="friend-name"
            required
            autoComplete="off"
            maxLength={MAX_LINK_NAME_LENGTH}
            aria-describedby="friend-name-note"
            value={friend}
            onChange={(event) => setFriend(event.target.value)}
          />
          <small id="friend-name-note">Only you see this.</small>
        </div>
        <label className="stars-check">
          <input type="checkbox" checked={sharesStars} onChange={(event) => setSharesStars(event.target.checked)} />
          Let them see how our stars match
        </label>
        <p className="friend-fine-print">
          They'd see the names of your signs, never your birth date, time or place.
        </p>
        <div><button className="groovy-button" disabled={busy}>Make their link</button></div>
      </form>
      <p role="alert">{problem}</p>
      {links.length > 0 && (
        <ul>
          {links.map(({ code, name: title, createdAt }) => (
            <InviteLink
              key={code}
              link={friendLink(code)}
              message="Be my friend on Major Arcana"
              title={title}
              isNew={code === newCode}
              warning={`${title} won't be able to add you with this link.`}
              onOff={() => turnOff(code)}
            >
              {code === newCode ? 'Ready to send!' : `Waiting for a yes since ${day(createdAt)}`}
            </InviteLink>
          ))}
        </ul>
      )}
    </section>
  );
}

export default MakeFriendLink;
