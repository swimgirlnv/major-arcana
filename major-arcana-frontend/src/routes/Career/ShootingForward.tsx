import Spread from '../../SiteComponents/Spread';

function ShootingForward() {
  return (
    <Spread
      spread="shootingForward"
      title="Shooting Forward"
      description="With our career shooting forward tarot reading, you'll be able to gain clarity on the steps you need to take to reach your professional goals and propel your career forward."
      heroClassName="career-hero"
      backTo="/career"
      positions={[
        "Dream Job",
        "How to Get There",
        "Qualities You Bring",
        "Where to Find Help",
        "What Needs Attention",
      ]}
    />
  );
}

export default ShootingForward;
