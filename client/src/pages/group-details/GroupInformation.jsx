import { useState } from 'react';
import { useNavigate } from 'react-router';
import { deleteGroup, joinGroup, leaveGroup, updateGroup } from '../../api/groups.js';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import GroupForm from '../../components/GroupForm.jsx';
import Notice from '../../components/Notice.jsx';
import { formatDateTime } from '../../dates.js';
import { useAction } from '../../hooks/useAction.js';

export default function GroupInformation({ group, onChange }) {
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

  return (
    <section className="card">
      <h2>Group Information</h2>
      {editing ? (
        <>
          <GroupForm group={group} submitLabel="Save" onSubmit={save} />
          <button className="button" type="button" onClick={() => setEditing(false)}>Cancel</button>
        </>
      ) : (
        <>
          <p><strong>Meeting:</strong> {formatDateTime(group.meetsAt)}</p>
          <p><strong>Location:</strong> {group.location}</p>
          <p><strong>Members:</strong> {group.memberCount} / {group.maxMembers}</p>
          <p><strong>Group leader:</strong> {group.leader.fullName}</p>
          {error && <Notice type="error">{error.message}</Notice>}
          {!group.isMember && (
            <button className="button primary" type="button" disabled={pending} onClick={join}>Join Group</button>
          )}
          {group.isMember && !group.isLeader && (
            <ConfirmButton label="Leave Group" question="Leave this group?"
              onConfirm={async () => {
                await leaveGroup(group.id);
                goToDashboard(`You left ${group.course}.`);
              }} />
          )}
          {group.isLeader && (
            <div className="row">
              <button className="button" type="button" onClick={() => setEditing(true)}>Edit Group</button>
              <ConfirmButton label="Delete Group"
                question="Delete this group, its members and its announcements? This cannot be undone."
                onConfirm={async () => {
                  await deleteGroup(group.id);
                  goToDashboard(`${group.course} was deleted.`);
                }} />
            </div>
          )}
        </>
      )}
    </section>
  );
}
