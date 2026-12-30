import Spread from '../../SiteComponents/Spread';

function DreamMessages() {
  return (
    <Spread
      spread="dreamMessages"
      title="Dream Messages"
      description="Whether you're experiencing recurring dreams, vivid nightmares, or simply want to unlock the secrets of your subconscious mind, our dream messages tarot reading can help."
      heroClassName="daily-hero"
      backTo="/daily"
      positions={[
        "Past Event",
        "Dream Theme",
        "Waking Life Block",
        "Message",
        "Lesson",
      ]}
    />
  );
}

export default DreamMessages;
