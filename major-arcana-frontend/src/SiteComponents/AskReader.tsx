import { useId } from 'react';
import { MAX_QUESTION_LENGTH, READER_KEYS, ReaderKey, READERS } from '../readers';
import ReaderPortrait from './ReaderPortrait';
import './AskReader.css';

type Props = {
  question: string;
  onQuestion: (question: string) => void;
  reader: ReaderKey;
  onReader: (reader: ReaderKey) => void;
  disabled?: boolean;
}

function AskReader({ question, onQuestion, reader, onReader, disabled }: Props) {
  const id = useId();
  const left = MAX_QUESTION_LENGTH - question.length;

  return (
    <div className="ask-reader">
      <label htmlFor={id}>What's on your mind?</label>
      <textarea
        id={id}
        rows={2}
        maxLength={MAX_QUESTION_LENGTH}
        placeholder="Should I say yes to the new job?"
        aria-describedby={`${id}-hint`}
        value={question}
        onChange={(event) => onQuestion(event.target.value)}
        disabled={disabled}
      />
      <p id={`${id}-hint`} className="ask-hint">
        {left <= 50 ? `${left} characters left` : 'Ask the cards a question, or leave this blank for a general reading.'}
      </p>
      <fieldset disabled={disabled}>
        <legend>Who should read for you?</legend>
        <div className="reader-options">
          {READER_KEYS.map((key) => (
            <label key={key} className={`reader-option ${key}`}>
              <ReaderPortrait reader={key} />
              <input
                type="radio"
                name={`${id}-reader`}
                value={key}
                checked={reader === key}
                onChange={() => onReader(key)}
              />
              <span className="reader-name">{READERS[key].name}</span>
              <span className="reader-about">{READERS[key].about}</span>
            </label>
          ))}
        </div>
      </fieldset>
    </div>
  );
}

export default AskReader;
