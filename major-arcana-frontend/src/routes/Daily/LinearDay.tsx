import Spread from '../../SiteComponents/Spread';

function LinearDay() {
  return (
    <Spread
      spread="linearDay"
      title="Linear Day"
      description="Whether you're looking to stay on top of your to-do list or need guidance on how to navigate challenging situations, our linear day tarot reading can help you stay grounded and focused throughout your day."
      heroClassName="daily-hero"
      backTo="/daily"
      positions={[
        "Morning",
        "Afternoon",
        "Evening",
      ]}
    />
  );
}

export default LinearDay;
