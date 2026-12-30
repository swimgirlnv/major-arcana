import Spread from '../../SiteComponents/Spread';

function HTF() {
  return (
    <Spread
      spread="howTheyFeel"
      title="How They Feel"
      description="These cards can help to provide you with personalized interpretations of how the other person is feeling and offer guidance on how to navigate the situation."
      heroClassName="love-hero"
      backTo="/love"
      positions={[
        "How They Feel About You",
        "How They Feel About the Relationship",
        "What Are Their Challenges?",
        "Where Is This Relationship Heading?",
      ]}
    />
  );
}

export default HTF;
