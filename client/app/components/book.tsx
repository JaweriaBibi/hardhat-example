"use client";

import * as React from "react";

export type Book = {
  id: number;
  name: string;
  year: number;
  author: string;
  finished: boolean;
};

type BookCardProps = {
  book: Book;
  onToggleFinished?: (id: number, next: boolean) => void;
  onDelete?: (id: number) => void;
};

const BookCard: React.FC<BookCardProps> = ({ book, onToggleFinished, onDelete }) => {
  const badge = book.finished
    ? "bg-green-100 text-green-800 ring-green-200"
    : "bg-yellow-100 text-yellow-800 ring-yellow-200";

  return (
    <div className="flex w-full items-start justify-between rounded-2xl border border-zinc-200 p-4 shadow-sm transition hover:shadow-md dark:border-zinc-800">
      <div className="pr-4">
        <div className="mb-1 flex items-center gap-2">
          <h3 className="text-lg font-semibold">{book.name}</h3>
          <span className={`rounded-full px-2 py-0.5 text-xs ring-1 ${badge}`}>
            {book.finished ? "Finished" : "Unfinished"}
          </span>
        </div>
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          <span className="font-medium">Author:</span> {book.author}
          <span className="mx-2 text-zinc-400">•</span>
          <span className="font-medium">Year:</span> {book.year}
          <span className="mx-2 text-zinc-400">•</span>
          <span className="font-medium">ID:</span> {book.id}
        </p>
      </div>

      <div className="flex items-center gap-3">
        <label className="flex cursor-pointer items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="h-4 w-4 rounded border-zinc-300 accent-zinc-900"
            checked={book.finished}
            onChange={(e) => onToggleFinished?.(book.id, e.target.checked)}
          />
          <span>Mark finished</span>
        </label>

        <button
          onClick={() => onDelete?.(book.id)}
          className="rounded-lg border border-red-200 px-3 py-1 text-xs font-medium text-red-600 transition hover:bg-red-50 dark:border-red-900/40 dark:hover:bg-red-900/20"
        >
          Delete
        </button>
      </div>
    </div>
  );
};

export default BookCard;
