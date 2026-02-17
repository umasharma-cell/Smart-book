"use client";

import { Bookmark } from "@/lib/types";

interface BookmarkListProps {
  bookmarks: Bookmark[];
  onDelete: (id: string) => void;
  isDeleting: string | null;
}

export default function BookmarkList({ bookmarks, onDelete, isDeleting }: BookmarkListProps) {
  if (bookmarks.length === 0) {
    return (
      <p className="text-gray-500 text-center py-8">
        No bookmarks yet. Add your first bookmark above.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-gray-200">
      {bookmarks.map((bookmark) => (
        <li key={bookmark.id} className="py-4 flex items-center justify-between gap-4">
          <div className="min-w-0 flex-1">
            <h3 className="text-sm font-medium text-gray-900 truncate">
              {bookmark.title}
            </h3>
            <a
              href={bookmark.url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-sm text-blue-600 hover:text-blue-800 truncate block"
            >
              {bookmark.url}
            </a>
          </div>
          <button
            onClick={() => onDelete(bookmark.id)}
            disabled={isDeleting === bookmark.id}
            className="px-3 py-1.5 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
          >
            {isDeleting === bookmark.id ? "Deleting..." : "Delete"}
          </button>
        </li>
      ))}
    </ul>
  );
}
