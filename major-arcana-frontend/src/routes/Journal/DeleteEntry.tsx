import { useNavigate } from 'react-router-dom';
import { deleteEntry } from '../../journal';
import ConfirmDelete from '../../SiteComponents/ConfirmDelete';

function DeleteEntry({ id }: { id: string }) {
  const navigate = useNavigate();

  return (
    <ConfirmDelete
      label="Delete this reading"
      question="Delete this reading and its notes for good?"
      onDelete={async () => {
        await deleteEntry(id);
        navigate('/journal', { replace: true });
      }}
    />
  );
}

export default DeleteEntry;
