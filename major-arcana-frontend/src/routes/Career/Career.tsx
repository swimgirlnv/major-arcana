import { useNavigate } from "react-router-dom";
import Tile from "../../SiteComponents/Tile";

function Career() {
  const navigate = useNavigate();

  return (
    <div className="page">
      <div className="page-hero career">
        <h1>Career Tarot Spreads</h1>
        <p>
          Looking to advance your career but not sure where to start? Our career tarot reading is here to
          help! This reading is designed to provide insight into your professional life and help
          guide you towards success. These cards can uncover hidden opportunities, identify
          potential obstacles, and offer advice on how to best navigate your career path. Whether
          you're starting out or looking to make a big change, our career tarot reading can provide
          the clarity and direction you need to achieve your goals.
        </p>
      </div>
      <div className="page-body">
        <div className="tile-grid">
          <Tile
            title="Shooting Forward"
            text="Looking for the way toward achieving what you want? This tarot spread can help clarify how you might attain your goals."
            onClick={() => navigate("/shootingForward")}
          />
          <Tile
            title="Self Reflection"
            text="If you are interested in finding your true self and your strengths, this spread will help you with personal growth and nurturing."
            onClick={() => navigate("/selfReflection")}
          />
          <Tile
            title="Completionist"
            text="This spread can guide you toward a sense of fulfillment, empowerment, and readiness for the goals you have in mind."
            onClick={() => navigate("/completionist")}
          />
        </div>
      </div>
    </div>
  );
}

export default Career;
