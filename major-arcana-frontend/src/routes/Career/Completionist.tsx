import Spread from '../../SiteComponents/Spread';

function Completionist() {
  return (
    <Spread
      spread="completionist"
      title="Completionist Tarot"
      description="Not all of it is necessary. But what if you did it anyway?"
      heroClassName="career-hero"
      backTo="/career"
      positions={[
        "An achievement/goal that you view as absolutely necessary",
        "An achievement/goal that you see as not necessary but desirable",
        "An achievement that seems unnecessary but is easily accomplished",
        "An achievement not easily attainable but worth your time",
        "What you get out of putting your all into collecting each achievement",
      ]}
    />
  );
}

export default Completionist;
