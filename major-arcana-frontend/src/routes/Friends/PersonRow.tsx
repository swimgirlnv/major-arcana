import { ReactNode } from 'react';

// Someone by name, with what you can do about them. `note` goes under the name.
function PersonRow({ name, note, children }: { name: string; note?: string; children: ReactNode }) {
  return (
    <li className="person-row">
      <div>
        <b>{name}</b>
        {note}
      </div>
      <div className="invite-actions">{children}</div>
    </li>
  );
}

export default PersonRow;
