import Spread from '../../SiteComponents/Spread';

function TrustYourGut() {
  return (
    <Spread
      spread="trustYourGut"
      title="Trust Your Gut"
      description="This tarot spread is designed to tap into your inner wisdom and guide you towards making choices aligned with your authentic self. Unveiling hidden insights and uncovering subconscious desires, this spread provides clarity on the path ahead. Whether you're facing a major life decision or seeking guidance in daily matters, this spread empowers you to trust your gut feelings and embrace your innate wisdom."
      heroClassName="daily-hero"
      backTo="/daily"
      positions={[
        "Describe your feelings toward a particular situation",
        "Describe how accurate your perception of the situation is",
        "How you can better understand what is going on",
        "Why you should trust your gut",
        "Something to know moving forward",
      ]}
    />
  );
}

export default TrustYourGut;
