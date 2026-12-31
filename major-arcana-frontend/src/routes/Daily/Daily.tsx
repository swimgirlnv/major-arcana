import { useNavigate } from "react-router-dom";
import CardOfTheDay from "../../CardOfTheDay";
import Tile from "../../SiteComponents/Tile";

function Daily() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="page-hero daily">
        <h1>Daily Tarot Spreads</h1>
        <p>
          Looking for a daily dose of inspiration and guidance? Our daily tarot readings are here to help!
          Perfect for anyone looking to gain insights into their daily life, overcome challenges, or
          make informed decisions, you can access your daily tarot reading anytime, anywhere, and
          start each day with a fresh perspective. Don't let life's uncertainties hold you back -
          let our daily tarot readings help guide you towards a brighter future.
        </p>
      </div>
      <CardOfTheDay />
      <div className="page-body">
        <div className="tile-grid">
          <Tile
            title="Linear Day"
            text="A simple three card spread that will help guide you through each part of the day."
            onClick={() => navigate("/linearDay")}
          />
          <Tile
            title="Dream Messages"
            text="Looking for insight on your dreams? This spread will help interpret the message your dream conveys."
            onClick={() => navigate("/dreamMessages")}
          />
          <Tile
            title="Trust Your Gut"
            text="If faced with a difficult situation or problem, this spread will help you trust your instincts."
            onClick={() => navigate("/trustYourGut")}
          />
          <Tile
            title="Need Advice?"
            text="A more in depth exploration of advice from your spiritual computer."
          />
        </div>
      </div>
    </div>
  );
}

export default Daily;
