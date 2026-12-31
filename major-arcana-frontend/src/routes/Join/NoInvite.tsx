import Doorway from './Doorway';

type Props = {
  email: string | null;
  // They opened an invite link, but it no longer works.
  isOld: boolean;
  onLogout: () => void;
};

// For someone who is logged in but hasn't been invited.
function NoInvite({ email, isOld, onLogout }: Props) {
  return (
    <Doorway title={isOld ? "This invite doesn't work" : 'You need an invite'} cards={[9, 2, 12]}>
      <p>
        {isOld
          ? 'Each link works for one person. Ask the friend who sent it for a new one, then open it here.'
          : 'Major Arcana is invite-only for now. If a friend sent you an invite link, open it here and you\'re in.'}
      </p>
      {email && <p>You're logged in as <b>{email}</b>.</p>}
      <button type="button" className="text-link" onClick={onLogout}>Log out</button>
    </Doorway>
  );
}

export default NoInvite;
