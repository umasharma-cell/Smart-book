"use client";

import { useState } from "react";
import { Bookmark } from "@/lib/types";
import BookmarkList from "./BookmarkList";
import AddBookmarkForm from "./AddBookmarkForm";
import { createClient } from "@/lib/supabase/client";

interface BookmarksContainerProps {
  initialBookmarks: Bookmark[];
  userId: string;
}

export default function BookmarksContainer({ initialBookmarks, userId }: BookmarksContainerProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = (bookmark: Bookmark) => {
    setBookmarks((prev) => [bookmark, ...prev]);
  };

  const handleDelete = async (id: string) => {
    setIsDeleting(id);
    setError(null);

    const supabase = createClient();
    const { error: deleteError } = await supabase
      .from("bookmarks")
      .delete()
      .eq("id", id);

    if (deleteError) {
      setError("Failed to delete bookmark");
      setIsDeleting(null);
      return;
    }

    setBookmarks((prev) => prev.filter((b) => b.id !== id));
    setIsDeleting(null);
  };

  return (
    <div className="space-y-6">
      <AddBookmarkForm onAdd={handleAdd} />

      <hr className="border-gray-200" />

      {error && (
        <div className="p-3 bg-red-50 text-red-700 rounded-md text-sm">
          {error}
        </div>
      )}

      <BookmarkList
        bookmarks={bookmarks}
        onDelete={handleDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
