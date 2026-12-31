import { MAX_NAME_LENGTH } from '../../profile';

// For someone who hasn't said what to call them, since friends see it.
function NameField({ name, onChange }: { name: string; onChange: (name: string) => void }) {
  return (
    <div className="friend-field">
      <label htmlFor="own-name">What do your friends call you?</label>
      <input
        id="own-name"
        required
        pattern=".*\S.*"
        maxLength={MAX_NAME_LENGTH}
        autoComplete="given-name"
        value={name}
        onChange={(event) => onChange(event.target.value)}
      />
    </div>
  );
}

export default NameField;
