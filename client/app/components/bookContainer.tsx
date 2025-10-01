"use client";

import * as React from "react";
import BookCard, { Book } from "./book";

type Filter = "all" | "finished" | "unfinished";

type Props = {
  initialBooks?: Book[];
};

const BookContainer: React.FC<Props> = ({ initialBooks = [] }) => {
  const [books, setBooks] = React.useState<Book[]>(initialBooks);
  const [filter, setFilter] = React.useState<Filter>("all");
  const [search, setSearch] = React.useState("");

  // form state
  const [name, setName] = React.useState("");
  const [author, setAuthor] = React.useState("");
  const [year, setYear] = React.useState("");
  const [finished, setFinished] = React.useState(false);
  const [submitting, setSubmitting] = React.useState(false);

  const filtered = React.useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((b) => {
      const matchesQ =
        !q ||
        b.name.toLowerCase().includes(q) ||
        b.author.toLowerCase().includes(q) ||
        String(b.year).includes(q) ||
        String(b.id).includes(q);

      const matchesFilter =
        filter === "all" ||
        (filter === "finished" && b.finished) ||
        (filter === "unfinished" && !b.finished);

      return matchesQ && matchesFilter;
    });
  }, [books, filter, search]);

  const counts = React.useMemo(
    () => ({
      all: books.length,
      finished: books.filter((b) => b.finished).length,
      unfinished: books.filter((b) => !b.finished).length,
    }),
    [books]
  );

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name || !author || !year) return;

    setSubmitting(true);
    // Local-only add; wire up to your contract later if needed
    const newId = books.length ? Math.max(...books.map((b) => b.id)) + 1 : 0;
    const draft: Book = {
      id: newId,
      name,
      author,
      year: Number(year),
      finished,
    };
    setBooks((prev) => [...prev, draft]);

    // reset form
    setName("");
    setAuthor("");
    setYear("");
    setFinished(false);
    setSubmitting(false);
  }

  function handleToggle(id: number, next: boolean) {
    setBooks((prev) => prev.map((b) => (b.id === id ? { ...b, finished: next } : b)));
  }

  function handleDelete(id: number) {
    setBooks((prev) => prev.filter((b) => b.id !== id));
  }

  return (
    <section className="mx-auto max-w-5xl space-y-6">
      {/* Toolbar */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold">Your Library</h2>
          <p className="text-sm text-zinc-600 dark:text-zinc-400">
            Add, search, filter and manage books.
          </p>
        </div>

        <input
          type="search"
          placeholder="Search title/author/year..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none ring-0 transition placeholder:text-zinc-400 focus:border-zinc-300 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-800 dark:bg-zinc-900 sm:w-72"
        />
      </div>

      {/* Quick stats */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard label="All" value={counts.all} />
        <StatCard label="Finished" value={counts.finished} />
        <StatCard label="Unfinished" value={counts.unfinished} />
      </div>

      {/* Add form */}
      <form
        onSubmit={handleCreate}
        className="grid grid-cols-1 gap-3 rounded-2xl border border-zinc-200 p-4 shadow-sm md:grid-cols-5 dark:border-zinc-800"
      >
        <input
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Title"
          className="md:col-span-2 rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-800 dark:bg-zinc-900"
        />
        <input
          required
          value={author}
          onChange={(e) => setAuthor(e.target.value)}
          placeholder="Author"
          className="rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-800 dark:bg-zinc-900"
        />
        <input
          required
          type="number"
          min={0}
          value={year}
          onChange={(e) => setYear(e.target.value)}
          placeholder="Year"
          className="rounded-xl border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-300 focus:ring-2 focus:ring-zinc-200 dark:border-zinc-800 dark:bg-zinc-900"
        />

        <div className="flex items-center justify-between gap-3 md:col-span-1">
          <label className="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 rounded border-zinc-300 accent-zinc-900"
              checked={finished}
              onChange={(e) => setFinished(e.target.checked)}
            />
            Finished
          </label>

          <button
            type="submit"
            disabled={submitting}
            className="rounded-xl bg-zinc-900 px-4 py-2 text-sm font-medium text-white transition hover:bg-zinc-800 disabled:opacity-60 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-white"
          >
            {submitting ? "Adding..." : "Add Book"}
          </button>
        </div>
      </form>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <FilterChip label="All" active={filter === "all"} onClick={() => setFilter("all")} />
        <FilterChip label="Finished" active={filter === "finished"} onClick={() => setFilter("finished")} />
        <FilterChip label="Unfinished" active={filter === "unfinished"} onClick={() => setFilter("unfinished")} />
      </div>

      {/* List */}
      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-300 p-8 text-center text-sm text-zinc-500 dark:border-zinc-700">
          No books match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filtered.map((b) => (
            <BookCard
              key={b.id}
              book={b}
              onToggleFinished={handleToggle}
              onDelete={handleDelete}
            />
          ))}
        </div>
      )}
    </section>
  );
};

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-zinc-200 p-4 dark:border-zinc-800">
      <div className="text-sm text-zinc-500">{label}</div>
      <div className="text-2xl font-semibold">{value}</div>
    </div>
  );
}

function FilterChip({
  label,
  active,
  onClick,
}: {
  label: string;
  active?: boolean;
  onClick?: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`rounded-full border px-3 py-1 text-xs font-medium transition ${
        active
          ? "border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900"
          : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
      }`}
    >
      {label}
    </button>
  );
}

export default BookContainer;
