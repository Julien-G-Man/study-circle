import { useCallback, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import { createGroup, searchGroups } from '../../api/groups.js';
import Field from '../../components/Field.jsx';
import GroupForm from '../../components/GroupForm.jsx';
import GroupList from '../../components/GroupList.jsx';
import Icon from '../../components/Icon.jsx';
import Modal from '../../components/Modal.jsx';
import PageHeader from '../../components/PageHeader.jsx';
import Pager from '../../components/Pager.jsx';
import { useLoad } from '../../hooks/useLoad.js';

const PAGE_SIZE = 12;
const NO_MATCHES = { icon: 'search', title: 'No open groups match', text: 'Try fewer filters, or create a group.' };

export default function GroupsPage() {
  const navigate = useNavigate();
  const { hash } = useLocation();
  const [query, setQuery] = useState({ offset: 0 });
  const results = useLoad(
    useCallback(() => searchGroups({ ...query, availableOnly: true, limit: PAGE_SIZE }), [query]),
  );

  const closeForm = () => navigate('/groups', { replace: true });

  function search(event) {
    event.preventDefault();
    const filters = [...new FormData(event.currentTarget)].map(([name, value]) => [name, value.trim()]);
    setQuery({ ...Object.fromEntries(filters), offset: 0 });
  }

  async function create(values) {
    const group = await createGroup(values);
    navigate(`/groups/${group.id}`, { replace: true, state: { message: 'Your group was created.' } });
  }

  return (
    <>
      <PageHeader title="Study Groups" subtitle="Find a group for your course, or start one.">
        <Link className="button wide-only" to="#create"><Icon name="plus" /> Create Group</Link>
      </PageHeader>
      <section className="card section" aria-label="Search Study Groups">
        <form className="filters" onSubmit={search} onReset={() => setQuery({ offset: 0 })}>
          <Field label="Course" name="course" maxLength={200} />
          <Field label="Day" name="date" type="date" />
          <Field label="Venue" name="location" maxLength={200} />
          <div className="actions">
            <button className="button"><Icon name="search" /> Search</button>
            <button className="button quiet" type="reset">Clear</button>
          </div>
        </form>
      </section>
      <section>
        <div className="section-header">
          <h2>Available Groups</h2>
          {results.data && <span className="muted">{results.data.total} open</span>}
        </div>
        <GroupList {...results} groups={results.data?.items} empty={NO_MATCHES} />
        {results.data && <Pager page={results.data} onChange={(offset) => setQuery({ ...query, offset })} />}
      </section>
      {hash === '#create' && (
        <Modal title="Create a Study Group" onClose={closeForm}>
          <GroupForm submitLabel="Create Group" onSubmit={create} onCancel={closeForm} />
        </Modal>
      )}
    </>
  );
}
