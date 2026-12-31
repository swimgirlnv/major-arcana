import { NewEntry } from '../journal';
import MakePoster from './MakePoster';
import SaveReading from './SaveReading';

// What a person can do with a reading they just got.
function ReadingActions({ entry }: { entry: NewEntry }) {
  return (
    <div className="reading-actions">
      <SaveReading entry={entry} />
      <MakePoster reading={entry} />
    </div>
  );
}

export default ReadingActions;
