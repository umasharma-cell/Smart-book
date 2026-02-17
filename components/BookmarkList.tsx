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
      <div className="text-center py-12">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={1.5}
            d="M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
          />
        </svg>
        <p className="mt-4 text-gray-500">No bookmarks yet</p>
        <p className="text-sm text-gray-400">Add your first bookmark above</p>
      </div>
    );
  }

  return (
    <div>
      <p className="text-sm text-gray-500 mb-3">
        {bookmarks.length} bookmark{bookmarks.length !== 1 ? "s" : ""}
      </p>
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
                className="text-sm text-blue-600 hover:text-blue-800 hover:underline truncate block"
              >
                {bookmark.url}
              </a>
            </div>
            <button
              onClick={() => onDelete(bookmark.id)}
              disabled={isDeleting === bookmark.id}
              className="flex-shrink-0 px-3 py-1.5 text-sm text-red-600 hover:text-red-800 hover:bg-red-50 rounded-md transition-colors disabled:opacity-50"
            >
              {isDeleting === bookmark.id ? "..." : "Delete"}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
