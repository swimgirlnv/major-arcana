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
import BuildSpread from './routes/Build/BuildSpread';

// Love Imports
import Love from './routes/Love/Love';
import HTF from './routes/Love/HTF';

// Career Imports
import Career from './routes/Career/Career';
import ShootingForward from './routes/Career/ShootingForward';
import SelfReflection from './routes/Career/SelfReflection';

// Daily Imports
import Daily from './routes/Daily/Daily';
import LinearDay from './routes/Daily/LinearDay';
import DreamMessages from './routes/Daily/DreamMessages';
import TrustYourGut from './routes/Daily/TrustYourGut';

import Surprise from './SiteComponents/Surprise';
import Footer from './SiteComponents/Footer';
import Tips from './routes/Tips/Tips';
import Completionist from './routes/Career/Completionist';

// Loaded only when opened, because the star chart maths is large.
const JournalEntry = lazy(() => import('./routes/Journal/JournalEntry'));
const Moonlight = lazy(() => import('./routes/Moon/Moonlight'));
const Astrology = lazy(() => import('./routes/Astrology/Astrology'));

function App() {
  // undefined until Firebase has checked for a saved login.
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  const handleLogout = () => signOut(auth);

  if (user === undefined) return null;

  return (
    <Router>
      <div id="top-of-page">
        {user && <TopBar onLogout={handleLogout} />}
      </div>
      <Routes>
        {!user ? (
          <Route path="*" element={<Login />} />
        ) : (
          <>
            <Route path="/" element={<Home onLogout={handleLogout} />} />
            <Route path="/career" element={<Career />} />
            <Route path="/love" element={<Love />} />
            <Route path="/daily" element={<Daily />} />
            <Route path="/photo" element={<PhotoSpread />} />
            <Route path="/build" element={<BuildSpread />} />
            <Route path="/journal" element={<Journal />} />
            <Route path="/journal/patterns" element={<Patterns />} />
            <Route path="/journal/:id" element={<Suspense fallback={<div className="page" />}><JournalEntry /></Suspense>} />
            <Route path="/astrology" element={<Suspense fallback={<div className="page" />}><Astrology /></Suspense>} />
            <Route path="/about" element={<About />} />
            <Route path="/HTF" element={<HTF />} />
            <Route path="/linearDay" element={<LinearDay />} />
            <Route path="/moonlight" element={<Suspense fallback={<div className="page" />}><Moonlight /></Suspense>} />
            <Route path="/dreamMessages" element={<DreamMessages />} />
            <Route path="/trustYourGut" element={<TrustYourGut />} />
            <Route path="/shootingForward" element={<ShootingForward />} />
            <Route path="/selfReflection" element={<SelfReflection />} />
            <Route path="/completionist" element={<Completionist />} />
            <Route path="/tips" element={<Tips />} />
            <Route path="*" element={<Navigate to="/" />} />
          </>
        )}
      </Routes>
      <Surprise />
      <Footer />
    </Router>
  );
}

export default App;