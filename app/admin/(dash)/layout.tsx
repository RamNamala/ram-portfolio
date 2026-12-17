import Link from "next/link";
import { signOut } from "../actions";

export default function DashLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-line pb-5">
        <nav
          aria-label="Admin"
          className="flex flex-wrap items-center gap-1 font-mono text-xs tracking-widest uppercase"
        >
          <span className="mr-3 text-signal">Admin</span>
          <Link
            href="/admin"
            className="rounded-md px-3 py-2 text-muted-foreground hover:text-foreground"
          >
            Projects
          </Link>
          <Link
            href="/admin/messages"
            className="rounded-md px-3 py-2 text-muted-foreground hover:text-foreground"
          >
            Messages
          </Link>
          <Link
            href="/"
            className="rounded-md px-3 py-2 text-muted-foreground hover:text-foreground"
          >
            View site
          </Link>
        </nav>
        <form action={signOut}>
          <button
            type="submit"
            className="rounded-md border border-line-strong px-3 py-1.5 font-mono text-xs tracking-wider uppercase hover:border-signal hover:text-signal"
          >
            Sign out
          </button>
        </form>
      </div>
      {children}
    </>
  );
}
