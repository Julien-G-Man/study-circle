import { initialsOf } from '../labels.js';

export default function Avatar({ name }) {
  return <span className="avatar" aria-hidden="true">{initialsOf(name)}</span>;
}
