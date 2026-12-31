import React, { lazy, Suspense, useEffect, useState } from "react";
import "./Home.css";
import { useNavigate } from "react-router-dom";
import CardOfTheDay from "./CardOfTheDay";
import { getProfile } from "./profile";
import Tile from "./SiteComponents/Tile";
import logo from "./assets/logo.webp";

const MoonPanel = lazy(() => import("./SiteComponents/MoonPanel"));

type Props = {
  pictureURL?: string;
  onLogout: () => void;
};

const Home: React.FC<Props> = () => {
  const navigate = useNavigate();
  const [userName, setUserName] = useState("");

  useEffect(() => {
    getProfile()
      .then((profile) => setUserName(profile?.name ?? ""))
      // The page works without a name.
      .catch(console.error);
  }, []);

  return (
    <div className="page">
      <div className="home-hero">
        <div className="home-hero-panel">
          <img className="home-logo" alt="Major Arcana" src={logo} />
          <div>
            <h1>{userName ? `${userName}, ready` : "Ready"} to discover the power of tarot?</h1>
            <p>Get personalized readings online from Artificial Intelligence.</p>
            <button className="groovy-button" onClick={() => navigate("/linearDay")}>
              Try a reading now!
            </button>
          </div>
        </div>
      </div>

      <CardOfTheDay />

      <Suspense fallback={<div className="moon-loading" />}>
        <MoonPanel />
      </Suspense>

      <div className="page-body" id="services">
        <h2 className="section-title">Pick your path</h2>
        <div className="tile-grid">
          <Tile
            className="career"
            title="Career"
            text="Find direction at work and in your goals."
            onClick={() => navigate("/career")}
          />
          <Tile
            className="love"
            title="Love"
            text="Explore matters of the heart."
            onClick={() => navigate("/love")}
          />
          <Tile
            className="daily"
            title="Daily"
            text="Start the day with a fresh perspective."
            onClick={() => navigate("/daily")}
          />
          <Tile
            className="stars"
            title="My Stars"
            text="See your birth chart and today's horoscope."
            onClick={() => navigate("/astrology")}
          />
        </div>
        <section className="home-photo">
          <div>
            <h2>Got your own deck?</h2>
            <p>Lay out your cards, then take a picture or build the spread card by card, and find out what they say about your question.</p>
          </div>
          <div className="home-photo-buttons">
            <button className="groovy-button" onClick={() => navigate("/photo")}>Take a picture</button>
            <button className="groovy-button" onClick={() => navigate("/build")}>Build my spread</button>
          </div>
        </section>
      </div>
    </div>
  );
};

export default Home;
