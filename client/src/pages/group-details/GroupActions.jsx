import { useState } from 'react';
import { useNavigate } from 'react-router';
import { deleteGroup, joinGroup, leaveGroup, updateGroup } from '../../api/groups.js';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import GroupForm from '../../components/GroupForm.jsx';
import Icon from '../../components/Icon.jsx';
import Modal from '../../components/Modal.jsx';
import Notice from '../../components/Notice.jsx';
import { useAction } from '../../hooks/useAction.js';

/** The actions open to the current user: join, leave, or edit and delete for the leader. */
export default function GroupActions({ group, onChange }) {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const { run, pending, error } = useAction();
  const goToDashboard = (message) => navigate('/dashboard', { state: { message } });

  const join = () =>
    run(async () => {
      await joinGroup(group.id);
      onChange('You joined this group.');
    });

  async function save(changes) {
    if (Object.keys(changes).length > 0) {
      await updateGroup(group.id, changes);
      onChange('Your changes were saved.');
    }
    setEditing(false);
  }

  if (!group.isMember) {
    return (
      <>
        {error && <Notice type="error">{error.message}</Notice>}
        <button className="button primary" type="button" disabled={pending} onClick={join}>Join Group</button>
      </>
    );
  }
  if (!group.isLeader) {
    return (
      <ConfirmButton label="Leave Group" icon="logout" question={`Leave ${group.course}?`}
        onConfirm={async () => {
          await leaveGroup(group.id);
          goToDashboard(`You left ${group.course}.`);
        }} />
    );
  }
  return (
    <>
      <button className="button" type="button" onClick={() => setEditing(true)}><Icon name="edit" /> Edit Group</button>
      <ConfirmButton label="Delete Group" icon="trash"
        question="Delete this group, its members and its announcements? This cannot be undone."
        onConfirm={async () => {
          await deleteGroup(group.id);
          goToDashboard(`${group.course} was deleted.`);
        }} />
      {editing && (
        <Modal title="Edit Group" onClose={() => setEditing(false)}>
          <GroupForm group={group} submitLabel="Save" onSubmit={save} onCancel={() => setEditing(false)} />
        </Modal>
      )}
    </>
  );
}
