import CardLibrary from './CardLibrary';
import SuitGuide from './SuitGuide';
import { QUIZ, spreadStop, SPREADS } from '../../onward';
import Onward from '../../SiteComponents/Onward';
import PageHero from '../../SiteComponents/PageHero';


function Tips(){

return (
    <div className="page">
      <PageHero className="tips" title="Tips and Tricks for Understanding Tarot" cards={[1, 5, 8]}>
        <p>A guide to Major Arcana, the cards, and more resources!</p>
      </PageHero>
      <div className="page-body">
      <section className="prose">
        <h2>How to use Major Arcana</h2>
        <p>
          Major Arcana is meant to be a fun way for mystics of all levels to interact with tarot, so the first tip is to 
          have fun and explore the different tarot spreads on the site, from a quick three cards to the big Celtic Cross.
        </p>
        <p>
          Within those spreads, you can flip the cards and then generate an AI reading, but we also encourage you to consider your own 
          interpretation of the cards and how they may relate to your question or situation! The cards within the spreads have some keywords 
          that may help you decipher the meaning of that card's context within the spread, but we've also curated a card library (below) with more in depth
          explanations of their meanings.
        </p>
        <p>
          Ultimately, trust your gut!
        </p>
      </section>
      <SuitGuide />
      <section id="library" className="library-section">
        <h2 className="section-title">Library of Cards</h2>
        <p className="library-lead">All 78 of them. Tap a card to find out what it's about.</p>
        <CardLibrary />
      </section>
      <Onward title="Ready to try it?" stops={[spreadStop('pastPresentFuture'), QUIZ, SPREADS]} />
      {/* <section className="section">
        <h2>More Tarot Resources</h2>
        <ResourceLibrary />
      </section> */}
      </div>
    </div>
)
}
export default Tips;