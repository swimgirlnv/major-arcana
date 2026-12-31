import { FormEvent, KeyboardEvent, useId, useRef, useState } from 'react';
import { FollowUp, MAX_FOLLOW_UPS, NewEntry } from '../journal';
import { ALL_CARDS } from '../minorCards';
import { DEFAULT_READER, MAX_QUESTION_LENGTH, readerName, READERS } from '../readers';
import { askFollowUp, errorText } from '../reading';
import './AskMore.css';

type Props = {
  entry: NewEntry;
  chat: FollowUp[];
  onChat: (chat: FollowUp[]) => void;
}

// A conversation with the reader about a reading they gave.
function AskMore({ entry, chat, onChat }: Props) {
  const id = useId();
  const input = useRef<HTMLTextAreaElement>(null);
  const [draft, setDraft] = useState('');
  // The question being answered now.
  const [asking, setAsking] = useState('');
  const [problem, setProblem] = useState('');

  const reader = readerName(entry.reader) ?? READERS[DEFAULT_READER].name;
  const left = MAX_FOLLOW_UPS - chat.length;
  const ideas = [
    `Tell me more about ${ALL_CARDS[entry.cards[0].id].name}`,
    'Which card should I listen to most?',
    'What could I do this week?',
  ];

  const ask = async () => {
    const question = draft.replace(/\s+/g, ' ').trim();
    if (!question || asking) return;
    setAsking(question);
    setDraft('');
    setProblem('');
    try {
      const answer = await askFollowUp(entry, chat, question);
      onChat([...chat, { question, answer }]);
    } catch (error) {
      console.error(error);
      setProblem(errorText(error));
      setDraft((newer) => newer || question);
    }
    setAsking('');
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    ask();
  };

  const handleKey = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    ask();
  };

  return (
    <section className="ask-more" aria-labelledby={`${id}-title`}>
      <h2 id={`${id}-title`}>{chat.length || asking ? `You and ${reader}` : `Ask ${reader} more`}</h2>
      <div className="chat" role="log">
        {[...chat, ...(asking ? [{ question: asking, answer: '' }] : [])].map(({ question, answer }, i) => (
          <div key={i} className="chat-turn">
            <p className="chat-question"><span className="chat-who">You</span>{question}</p>
            <p className={answer ? 'chat-answer' : 'chat-answer thinking'}>
              <span className="chat-who">{reader}</span>
              {answer || 'Looking back at your cards...'}
            </p>
          </div>
        ))}
      </div>
      {left > 0 ? (
        <form onSubmit={handleSubmit}>
          {!chat.length && !asking && (
            <div className="chat-ideas">
              {ideas.map((idea) => (
                <button
                  key={idea}
                  type="button"
                  onClick={() => {
                    setDraft(idea);
                    input.current?.focus();
                  }}
                >
                  {idea}
                </button>
              ))}
            </div>
          )}
          <label htmlFor={id}>{chat.length ? 'Ask something else' : 'What are you still wondering?'}</label>
          <div className="chat-box">
            <textarea
              ref={input}
              id={id}
              rows={2}
              maxLength={MAX_QUESTION_LENGTH}
              aria-describedby={`${id}-hint`}
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              onKeyDown={handleKey}
            />
            <button type="submit" className="groovy-button" disabled={!draft.trim() || asking !== ''}>Ask</button>
          </div>
          <p id={`${id}-hint`} className="chat-hint">
            {left === 1 ? 'One question left for this reading.' : `You can ask ${left} ${chat.length ? 'more ' : ''}questions about this reading.`}
          </p>
          <p className="chat-problem" role="alert">{problem}</p>
        </form>
      ) : (
        <p className="chat-hint">That was the last question for this reading. Shuffle again whenever you'd like a new one.</p>
      )}
    </section>
  );
}

export default AskMore;
