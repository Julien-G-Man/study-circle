import { useCallback, useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router';
import { createGroup, searchGroups } from '../../api/groups.js';
import Field from '../../components/Field.jsx';
import GroupForm from '../../components/GroupForm.jsx';
import GroupList from '../../components/GroupList.jsx';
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

  useEffect(() => {
    if (hash === '#create') document.getElementById('create').scrollIntoView();
  }, [hash]);

  function search(event) {
    event.preventDefault();
    const filters = [...new FormData(event.currentTarget)].map(([name, value]) => [name, value.trim()]);
    setQuery({ ...Object.fromEntries(filters), offset: 0 });
  }

  async function create(values) {
    const group = await createGroup(values);
    navigate(`/groups/${group.id}`, { state: { message: 'Your group was created.' } });
  }

  return (
    <>
      <title>Study Groups | StudyCircle</title>
      <h1>Study Groups</h1>
      <section className="card form">
        <h2>Search Study Groups</h2>
        <form className="columns filters" onSubmit={search} onReset={() => setQuery({ offset: 0 })}>
          <Field label="Course" name="course" maxLength={200} />
          <Field label="Day" name="date" type="date" />
          <Field label="Venue" name="location" maxLength={200} />
          <div className="row">
            <button className="button">Search</button>
            <button className="button" type="reset">Clear</button>
          </div>
        </form>
      </section>
      <div className="split panel">
        <section className="results">
          <h2>Available Groups</h2>
          <GroupList {...results} groups={results.data?.items} empty={NO_MATCHES} />
          {results.data && <Pager page={results.data} onChange={(offset) => setQuery({ ...query, offset })} />}
        </section>
        <section className="card form" id="create">
          <h2>Create a Study Group</h2>
          <GroupForm submitLabel="Create Group" onSubmit={create} />
        </section>
      </div>
    </>
  );
}
