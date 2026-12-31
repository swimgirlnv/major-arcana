import { useState } from 'react';
import { FollowUp, NewEntry } from '../journal';
import AskMore from './AskMore';
import MakePoster from './MakePoster';
import SaveReading from './SaveReading';

// What a person can do with a reading they just got.
function ReadingActions({ entry }: { entry: NewEntry }) {
  const [chat, setChat] = useState<FollowUp[]>([]);

  return (
    <>
      <AskMore entry={entry} chat={chat} onChat={setChat} />
      <div className="reading-actions">
        <SaveReading entry={{ ...entry, ...(chat.length > 0 && { chat }) }} />
        <MakePoster reading={entry} />
      </div>
    </>
  );
}

export default ReadingActions;
