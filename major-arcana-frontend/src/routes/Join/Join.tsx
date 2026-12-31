import { useEffect, useState } from 'react';
import { checkInvite } from '../../access';
import AccountForm from './AccountForm';
import Doorway from './Doorway';

// Where an invite link leads.
function Join({ code }: { code: string }) {
  const [status, setStatus] = useState<'checking' | 'valid' | 'used' | 'old'>('checking');
  const [isLogin, setIsLogin] = useState(false);

  useEffect(() => {
    let current = true;
    checkInvite({ code })
      .then(({ data }) => current && setStatus(data.valid ? 'valid' : data.used ? 'used' : 'old'))
      .catch((error) => {
        console.error(error);
        // The code is checked again when they join.
        if (current) setStatus('valid');
      });
    return () => {
      current = false;
    };
  }, [code]);

  if (status === 'checking') {
    return <Doorway title="You're invited!" cards={[6, 0, 19]}><p role="status">Checking your invite...</p></Doorway>;
  }

  // Often the person it was for, back again from the same message.
  if (status === 'used') {
    return (
      <Doorway title="Welcome back!" cards={[6, 0, 19]}>
        <p>This invite has been used. If that was you, log in here. If not, ask your friend for a link of your own.</p>
        <AccountForm />
      </Doorway>
    );
  }

  if (status === 'old') {
    return (
      <Doorway title="This invite has expired" cards={[9, 13, 12]}>
        <p>Ask the friend who sent it for a new link. If you already have an account, you can still log in.</p>
        <AccountForm />
      </Doorway>
    );
  }

  return (
    <Doorway title={isLogin ? 'Welcome back!' : "You're invited!"} cards={[6, 0, 19]}>
      {!isLogin && (
        <p>
          Bring a question, swirl the deck and pick your cards. One of our four readers will tell you what they mean.
          Make an account and you're in.
        </p>
      )}
      <AccountForm key={String(isLogin)} isNew={!isLogin} />
      <button type="button" className="text-link" onClick={() => setIsLogin(!isLogin)}>
        {isLogin ? "I'm new here" : 'I already have an account'}
      </button>
    </Doorway>
  );
}

export default Join;
