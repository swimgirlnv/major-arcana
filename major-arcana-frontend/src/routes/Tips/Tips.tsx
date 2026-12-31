import CardLibrary from './CardLibrary';


function Tips(){

return (
    <div className="page">
      <div className="page-hero tips">
        <h1>Tips and Tricks for Understanding Tarot</h1>
        <p>A guide to Major Arcana, the cards, and more resources!</p>
      </div>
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
      <section>
        <h2 className="section-title">Library of Cards</h2>
        <CardLibrary />
      </section>
      {/* <section className="section">
        <h2>More Tarot Resources</h2>
        <ResourceLibrary />
      </section> */}
      </div>
    </div>
)
}
export default Tips;