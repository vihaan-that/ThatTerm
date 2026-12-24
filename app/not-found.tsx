import Link from 'next/link';
import { issue } from '../content/issue';

export default function NotFound() {
  const { title, body, back } = issue.notFound;
  return (
    <main
      id="contents"
      tabIndex={-1}
      className="halftone grid min-h-svh place-content-center p-6"
    >
      <div className="hard-shadow -rotate-1 border-4 border-line bg-surface p-8 text-on-surface">
        <h1 className="font-display text-4xl">{title}</h1>
        <p className="my-4">{body}</p>
        <Link href="/" className="text-on-surface">
          {back}
        </Link>
      </div>
    </main>
  );
}
