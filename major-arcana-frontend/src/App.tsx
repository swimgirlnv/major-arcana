import { lazy, Suspense, useEffect, useState } from "react";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { auth } from "../firebase";
import { Access, getAccess } from "./access";
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import Home from "./Home";
import Login from "./Login";
import TopBar from './SiteComponents/TopBar';
import Journal from './routes/Journal/Journal';
import AllSpreads from './routes/Spreads/AllSpreads';
import CategoryPage from './routes/Spreads/CategoryPage';
import Spread from './SiteComponents/Spread';
import { CATEGORIES, spreadPath } from './spreads';

import Doorway from './routes/Join/Doorway';
import Join from './routes/Join/Join';
import NoInvite from './routes/Join/NoInvite';

import ScrollToTop from './SiteComponents/ScrollToTop';
import SoundSwitch from './SiteComponents/SoundSwitch';
import Footer from './SiteComponents/Footer';

// Loaded only when opened, to keep the first visit quick.
const Patterns = lazy(() => import('./routes/Journal/Patterns'));
const About = lazy(() => import('./routes/About/About'));
const PhotoSpread = lazy(() => import('./routes/Photo/PhotoSpread'));
const BuildSpread = lazy(() => import('./routes/Build/BuildSpread'));
const MadeSpread = lazy(() => import('./routes/Build/MadeSpread'));
const Tips = lazy(() => import('./routes/Tips/Tips'));
const Invites = lazy(() => import('./routes/Invites/Invites'));
const ProfilePage = lazy(() => import('./routes/Profile/Profile'));
const Friends = lazy(() => import('./routes/Friends/Friends'));
const AddFriend = lazy(() => import('./routes/Friends/AddFriend'));
const FriendMatch = lazy(() => import('./routes/Friends/FriendMatch'));
const NewGroup = lazy(() => import('./routes/Friends/NewGroup'));
const GroupSpread = lazy(() => import('./routes/Friends/GroupSpread'));
const Quiz = lazy(() => import('./routes/Quiz/Quiz'));
const JournalEntry = lazy(() => import('./routes/Journal/JournalEntry'));
const Moonlight = lazy(() => import('./routes/Moon/Moonlight'));
const CosmicMatch = lazy(() => import('./routes/Match/CosmicMatch'));
const Astrology = lazy(() => import('./routes/Astrology/Astrology'));

// Spreads with a page of their own, by key.
const SPECIAL_SPREADS: Record<string, typeof Moonlight | undefined> = {
  moonlight: Moonlight,
  cosmicMatch: CosmicMatch,
};

const handleLogout = () => signOut(auth);

function useInviteCode(): string {
  const { pathname, hash } = useLocation();
  return pathname === '/join' ? hash.slice(1) : '';
}

function LoggedOut() {
  const code = useInviteCode();
  return (
    <>
      {code ? <Join key={code} code={code} /> : <Login />}
      <Footer />
    </>
  );
}

// Lets members in, and turns an invite link into membership.
function LoggedIn({ user }: { user: User }) {
  const code = useInviteCode();
  const [access, setAccess] = useState<Access>();
  const [failed, setFailed] = useState(false);
  // Counts up to check again after a failure.
  const [attempt, setAttempt] = useState(0);
  const isMember = access?.member === true;

  useEffect(() => {
    if (isMember) return;
    let current = true;
    setFailed(false);
    getAccess(user, code)
      .then((found) => current && setAccess(found))
      .catch((error) => {
        console.error(error);
        if (current) setFailed(true);
      });
    return () => {
      current = false;
    };
  }, [user, code, attempt, isMember]);

  if (isMember) return <Site access={access} />;

  return (
    <>
      {failed ? (
        <Doorway title="We couldn't open the door" cards={[9, 16, 12]}>
          <p>Something went wrong while letting you in. Your account is fine.</p>
          <button type="button" className="groovy-button" onClick={() => setAttempt(attempt + 1)}>Try again</button>
          <button type="button" className="text-link" onClick={handleLogout}>Log out</button>
        </Doorway>
      ) : access ? (
        <NoInvite email={user.email} isOld={code !== ''} onLogout={handleLogout} />
      ) : (
        <Doorway title="Opening the door" cards={[6, 0, 19]}><p role="status">One moment...</p></Doorway>
      )}
      <Footer />
    </>
  );
}

function Site({ access }: { access: Access }) {
  return (
    <>
      <TopBar onLogout={handleLogout} />
      <main className="site-main" tabIndex={-1}>
        <Suspense fallback={<div className="page" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/spreads" element={<AllSpreads />} />
            {CATEGORIES.map((category) => (
              <Route key={category.key} path={`/${category.key}`} element={<CategoryPage category={category} />} />
            ))}
            {CATEGORIES.flatMap((category) => category.spreads.map((spread) => {
              const props = { spread, category: category.key };
              const Special = SPECIAL_SPREADS[spread.key];
              return (
                <Route
                  key={spread.key}
                  path={spreadPath(spread)}
                  element={Special
                    ? <Special {...props} />
                    : <Spread key={spread.key} {...props} />}
                />
              );
            }))}
            <Route path="/photo" element={<PhotoSpread />} />
            <Route path="/build" element={<BuildSpread />} />
            <Route path="/spreads/made/:id" element={<MadeSpread />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/journal/patterns" element={<Patterns />} />
            <Route path="/journal/:id" element={<JournalEntry />} />
            <Route path="/astrology" element={<Astrology />} />
            <Route path="/profile" element={<ProfilePage onLogout={handleLogout} isOwner={access.owner} />} />
            <Route path="/about" element={<About />} />
            <Route path="/tips" element={<Tips />} />
            <Route path="/friends" element={<Friends />} />
            <Route path="/friends/add" element={<AddFriend />} />
            <Route path="/friends/match/:uids" element={<FriendMatch />} />
            <Route path="/friends/new/:uids" element={<NewGroup />} />
            <Route path="/friends/spread/:id" element={<GroupSpread />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="/invites" element={<Invites />} />
            <Route path="/join" element={<Navigate to="/" replace state={{ welcome: access.isNew }} />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </Suspense>
      </main>
      <SoundSwitch />
      <Footer onLogout={handleLogout} isOwner={access.owner} />
    </>
  );
}

function App() {
  // undefined until Firebase has checked for a saved login.
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  if (user === undefined) return null;

  return (
    <Router>
      <ScrollToTop />
      {user ? <LoggedIn key={user.uid} user={user} /> : <LoggedOut />}
    </Router>
  );
}

export default App;