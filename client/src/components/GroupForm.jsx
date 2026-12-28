import { fieldErrors } from '../api/client.js';
import { fromInputValue, toInputValue } from '../dates.js';
import { useAction } from '../hooks/useAction.js';
import Field from './Field.jsx';
import Notice from './Notice.jsx';

/** Calls `onSubmit` with the fields that differ from `group`, or with all fields for a new group. */
export default function GroupForm({ group, submitLabel, onSubmit, onCancel }) {
  const { run, pending, error } = useAction();
  const errors = fieldErrors(error);
  const initial = {
    course: group?.course ?? '',
    topic: group?.topic ?? '',
    meetsAt: group ? toInputValue(group.meetsAt) : '',
    location: group?.location ?? '',
    maxMembers: String(group?.maxMembers ?? ''),
  };

  function submit(event) {
    event.preventDefault();
    const values = [...new FormData(event.currentTarget)].filter(([name, value]) => value !== initial[name]);
    const changes = Object.fromEntries(values);
    if (changes.meetsAt) changes.meetsAt = fromInputValue(changes.meetsAt);
    if (changes.maxMembers) changes.maxMembers = Number(changes.maxMembers);
    run(() => onSubmit(changes));
  }

  return (
    <form className="form" onSubmit={submit}>
      {error && <Notice type="error">{error.message}</Notice>}
      <Field label="Course name" name="course" required minLength={2} maxLength={100}
        defaultValue={initial.course} error={errors.course} />
      <Field label="Topic" name="topic" required minLength={2} maxLength={200}
        defaultValue={initial.topic} error={errors.topic} />
      <Field label="Date and time" name="meetsAt" type="datetime-local" required
        defaultValue={initial.meetsAt} error={errors.meetsAt} />
      <Field label="Location" name="location" required minLength={2} maxLength={200}
        defaultValue={initial.location} error={errors.location} />
      <Field label="Maximum members" name="maxMembers" type="number" required min={2} max={100}
        hint="Including you" defaultValue={initial.maxMembers} error={errors.maxMembers} />
      <div className="actions end">
        <button className="button" type="button" onClick={onCancel}>Cancel</button>
        <button className="button primary" disabled={pending}>{submitLabel}</button>
      </div>
    </form>
  );
}
