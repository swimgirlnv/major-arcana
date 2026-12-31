import { lazy, Suspense, useEffect, useState } from "react";
import { onAuthStateChanged, signOut, User } from "firebase/auth";
import { auth } from "../firebase";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Home from "./Home";
import Login from "./Login";
import TopBar from './SiteComponents/TopBar';
import Journal from './routes/Journal/Journal';
import Patterns from './routes/Journal/Patterns';
import About from './routes/About/About';
import PhotoSpread from './routes/Photo/PhotoSpread';
import AllSpreads from './routes/Spreads/AllSpreads';
import CategoryPage from './routes/Spreads/CategoryPage';
import Spread from './SiteComponents/Spread';
import { CATEGORIES, spreadPath } from './spreads';
import BuildSpread from './routes/Build/BuildSpread';

import ScrollToTop from './SiteComponents/ScrollToTop';
import Surprise from './SiteComponents/Surprise';
import SoundSwitch from './SiteComponents/SoundSwitch';
import Footer from './SiteComponents/Footer';
import Tips from './routes/Tips/Tips';
import Quiz from './routes/Quiz/Quiz';

// Loaded only when opened, because the star chart maths is large.
const JournalEntry = lazy(() => import('./routes/Journal/JournalEntry'));
const Moonlight = lazy(() => import('./routes/Moon/Moonlight'));
const CosmicMatch = lazy(() => import('./routes/Match/CosmicMatch'));
const Astrology = lazy(() => import('./routes/Astrology/Astrology'));

// Spreads with a page of their own, by key.
const SPECIAL_SPREADS: Record<string, typeof Moonlight | undefined> = {
  moonlight: Moonlight,
  cosmicMatch: CosmicMatch,
};

function App() {
  // undefined until Firebase has checked for a saved login.
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  const handleLogout = () => signOut(auth);

  if (user === undefined) return null;

  return (
    <Router>
      <ScrollToTop />
      {user && <TopBar onLogout={handleLogout} />}
      <Routes>
        {!user ? (
          <Route path="*" element={<Login />} />
        ) : (
          <>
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
                    ? <Suspense fallback={<div className="page" />}><Special {...props} /></Suspense>
                    : <Spread key={spread.key} {...props} />}
                />
              );
            }))}
            <Route path="/photo" element={<PhotoSpread />} />
            <Route path="/build" element={<BuildSpread />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/journal/patterns" element={<Patterns />} />
            <Route path="/journal/:id" element={<Suspense fallback={<div className="page" />}><JournalEntry /></Suspense>} />
            <Route path="/astrology" element={<Suspense fallback={<div className="page" />}><Astrology /></Suspense>} />
            <Route path="/about" element={<About />} />
            <Route path="/tips" element={<Tips />} />
            <Route path="/quiz" element={<Quiz />} />
            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}
      </Routes>
      <Surprise />
      {user && <SoundSwitch />}
      <Footer onLogout={user ? handleLogout : undefined} />
    </Router>
  );
}

export default App;