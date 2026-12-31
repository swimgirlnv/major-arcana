import { lazy, Suspense, useEffect, useState } from "react";
import "./Home.css";
import { Link, useLocation, useNavigate } from "react-router-dom";
import CardOfTheDay from "./CardOfTheDay";
import { CARD_BACK, smallPicture } from "./cards";
import { useWaitingRequests } from "./friends";
import { formatDate, JournalEntry, listEntries, picturedCards } from "./journal";
import { getName } from "./profile";
import DrawnCardImage from "./routes/Journal/DrawnCardImage";
import CardFan from "./SiteComponents/CardFan";
import SurpriseMe from "./SiteComponents/SurpriseMe";
import Tour from "./SiteComponents/Tour";
import { ALL_SPREADS } from "./spreads";
import logo from "./assets/logo.webp";

const MoonPanel = lazy(() => import("./SiteComponents/MoonPanel"));

// The Sun, The Moon and The Star, for My Stars.
const STAR_CARDS = [19, 18, 17];

// The High Priestess, The Hermit and The Magician, for the quiz.
const QUIZ_CARDS = [2, 9, 1];

// The Empress, The Lovers and The Sun, for friends.
const FRIEND_CARDS = [3, 6, 19];

function greeting(): string {
  const hour = new Date().getHours();
  if (hour < 5) return "Up late";
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

function Home() {
  const waiting = useWaitingRequests();
  const [userName, setUserName] = useState("");
  // The newest saved reading, if there is one.
  const [latest, setLatest] = useState<JournalEntry>();

  // Set for someone who just joined, and by the footer.
  const { state } = useLocation();
  const navigate = useNavigate();

  const closeTour = (finished: boolean) => {
    navigate(".", { replace: true, state: null });
    if (finished) document.querySelector(".daily-card")?.scrollIntoView({ block: "center" });
  };

  useEffect(() => {
    // The page works without a name or a reading.
    getName()
      .then(setUserName)
      .catch(console.error);
    listEntries(undefined, 1)
      .then(({ entries }) => setLatest(entries[0]))
      .catch(console.error);
  }, []);

  return (
    <div className="page">
      {state?.welcome && <Tour onClose={closeTour} />}
      <header className="home-hero">
        <div className="home-hero-panel">
          <img className="home-logo" alt="Major Arcana" src={logo} />
          <div>
            <h1>{greeting()}, {userName || "stargazer"}{greeting() === "Up late" ? "?" : "."}</h1>
            <p>What should we ask the cards? Pick the one that's calling you.</p>
            <div className="home-hero-actions">
              <SurpriseMe />
              <Link className="text-link" to="/spreads">See all {ALL_SPREADS.length} spreads</Link>
            </div>
          </div>
        </div>
        <CardFan />
      </header>

      <CardOfTheDay />

      <Suspense fallback={<div className="moon-loading" />}>
        <MoonPanel />
      </Suspense>

      <div className="page-body">
        <h2 className="section-title">Wander a little</h2>
        <div className="wander">
          <Link className="wander-panel wander-journal" to={latest ? `/journal/${latest.id}` : "/journal"}>
            <div>
              <h3>{latest ? "Where you left off" : "Your journal"}</h3>
              {latest ? (
                <p><b>{latest.title}</b><br />{formatDate(latest.createdAt)}</p>
              ) : (
                <p>Save a reading, jot down what it meant, and see which cards keep following you.</p>
              )}
            </div>
            <div className="wander-cards" aria-hidden="true">
              {latest
                ? picturedCards(latest).slice(0, 3).map((card) => <DrawnCardImage key={card.id} card={card} />)
                : [0, 1, 2].map((i) => <img key={i} src={CARD_BACK} alt="" />)}
            </div>
          </Link>
          <Link className="wander-panel wander-stars" to="/astrology">
            <div>
              <h3>My Stars</h3>
              <p>Your birth chart, the cards that go with it, and today's horoscope.</p>
            </div>
            <div className="wander-cards" aria-hidden="true">
              {STAR_CARDS.map((id) => <img key={id} src={smallPicture(id)} alt="" loading="lazy" />)}
            </div>
          </Link>
          <Link className="wander-panel wander-friends" to="/friends">
            <div>
              <h3>{waiting > 0 ? "Someone wants to be friends" : "Bring your friends"}</h3>
              <p>
                {waiting > 0
                  ? `You have ${waiting === 1 ? "a friend request" : `${waiting} friend requests`} waiting.`
                  : "Find people you know, see how your stars match, or do a spread together."}
              </p>
            </div>
            <div className="wander-cards" aria-hidden="true">
              {FRIEND_CARDS.map((id) => <img key={id} src={smallPicture(id)} alt="" loading="lazy" />)}
            </div>
          </Link>
          <Link className="wander-panel wander-quiz" to="/quiz">
            <div>
              <h3>Learn the cards</h3>
              <p>Five quick questions a day, close-ups and all. Watch your deck turn face up as you go.</p>
            </div>
            <div className="wander-cards" aria-hidden="true">
              {QUIZ_CARDS.map((id) => <img key={id} src={smallPicture(id)} alt="" loading="lazy" />)}
            </div>
          </Link>
          <section className="wander-panel wander-deck">
            <div>
              <h3>Got your own deck?</h3>
              <p>Lay your cards out on the table, and we'll read those too.</p>
            </div>
            <div className="wander-buttons">
              <Link className="groovy-button" to="/photo">Take a picture</Link>
              <Link className="groovy-button" to="/build?cards=mine">Build it card by card</Link>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

export default Home;
