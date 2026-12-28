import { useCallback, useState } from 'react';
import { deleteAnnouncement, fetchAnnouncements, postAnnouncement } from '../../api/announcements.js';
import { fieldErrors } from '../../api/client.js';
import ConfirmButton from '../../components/ConfirmButton.jsx';
import Field from '../../components/Field.jsx';
import Notice from '../../components/Notice.jsx';
import Pager from '../../components/Pager.jsx';
import { formatDateTime } from '../../dates.js';
import { useAction } from '../../hooks/useAction.js';
import { useLoad } from '../../hooks/useLoad.js';

const PAGE_SIZE = 10;

export default function NoticeBoard({ groupId, canPost }) {
  const [offset, setOffset] = useState(0);
  const { data: page, error, reload } = useLoad(
    useCallback(() => fetchAnnouncements(groupId, { limit: PAGE_SIZE, offset }), [groupId, offset]),
  );

  function showNewest() {
    setOffset(0);
    reload();
  }

  return (
    <section>
      <h2>Notice Board</h2>
      {canPost && <PostForm groupId={groupId} onPosted={showNewest} />}
      {error && <Notice type="error">{error.message}</Notice>}
      {page?.total === 0 && <Notice>No announcements yet.</Notice>}
      <ul className="plain-list">
        {page?.items.map(({ id, author, body, createdAt }) => (
          <li className="card" key={id}>
            <p className="message-body">{body}</p>
            <p className="muted">{author.fullName} · {formatDateTime(createdAt)}</p>
            {canPost && (
              <ConfirmButton label="Delete" question="Delete this announcement? This cannot be undone."
                onConfirm={async () => {
                  await deleteAnnouncement(groupId, id);
                  showNewest();
                }} />
            )}
          </li>
        ))}
      </ul>
      {page && <Pager page={page} onChange={setOffset} />}
    </section>
  );
}

function PostForm({ groupId, onPosted }) {
  const [text, setText] = useState('');
  const [posted, setPosted] = useState(false);
  const { run, pending, error } = useAction();

  async function submit(event) {
    event.preventDefault();
    setPosted(false);
    const succeeded = await run(() => postAnnouncement(groupId, text));
    if (!succeeded) return;
    setText('');
    setPosted(true);
    onPosted();
  }

  return (
    <form className="card form" onSubmit={submit}>
      <Field label="New announcement" as="textarea" rows={3} required maxLength={2000} value={text}
        onChange={(event) => setText(event.target.value)} error={fieldErrors(error).body} />
      {error && <Notice type="error">{error.message}</Notice>}
      {posted && <Notice type="success">Announcement posted.</Notice>}
      <button className="button primary" disabled={pending}>Post</button>
    </form>
  );
}
