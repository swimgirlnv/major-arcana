import Spread from '../../SiteComponents/Spread';

function SelfReflection() {
  return (
    <Spread
      spread="selfReflection"
      title="Self Reflection"
      description="This spread can help you gain insight about how self-talk may be holding you back."
      heroClassName="career-hero"
      backTo="/career"
      positions={[
        "How is my self-talk affecting my ability to be true to myself?",
        "What am I hiding from myself out of shame or fear?",
        "What is a healing aspect/influence that I can access right now to help me overcome this?",
        "What do I need to let go of?",
        "What do I need to embrace and nurture right now?",
      ]}
    />
  );
}

export default SelfReflection;
