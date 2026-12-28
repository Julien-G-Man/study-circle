export default function Avatar({ name }) {
  const words = name.trim().split(/\s+/);
  const initials = [words[0], words.length > 1 && words.at(-1)].filter(Boolean).map((word) => [...word][0]);
  return <span className="avatar" aria-hidden="true">{initials.join('').toUpperCase()}</span>;
}
