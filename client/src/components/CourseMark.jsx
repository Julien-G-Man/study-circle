import { initialsOf } from '../labels.js';

/** A tile with the initials of a course. */
export default function CourseMark({ course }) {
  return <span className="course-mark" aria-hidden="true">{initialsOf(course)}</span>;
}
