"use client";

import { useState, useEffect } from "react";
import { Bookmark } from "@/lib/types";
import BookmarkList from "./BookmarkList";
import AddBookmarkForm from "./AddBookmarkForm";
import { createClient } from "@/lib/supabase/client";
import { RealtimePostgresChangesPayload } from "@supabase/supabase-js";

interface BookmarksContainerProps {
  initialBookmarks: Bookmark[];
  userId: string;
}

export default function BookmarksContainer({ initialBookmarks, userId }: BookmarksContainerProps) {
  const [bookmarks, setBookmarks] = useState<Bookmark[]>(initialBookmarks);
  const [isDeleting, setIsDeleting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Realtime subscription for cross-tab sync
  useEffect(() => {
    const supabase = createClient();

    const channel = supabase
      .channel("bookmarks-realtime")
      .on<Bookmark>(
        "postgres_changes",
        {
          event: "INSERT",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${userId}`,
        },
        (payload: RealtimePostgresChangesPayload<Bookmark>) => {
          const newBookmark = payload.new as Bookmark;
          // Add to list if not already present (avoid duplicates from same tab)
          setBookmarks((prev) => {
            if (prev.some((b) => b.id === newBookmark.id)) {
              return prev;
            }
            return [newBookmark, ...prev];
          });
        }
      )
      .on<Bookmark>(
        "postgres_changes",
        {
          event: "DELETE",
          schema: "public",
          table: "bookmarks",
          filter: `user_id=eq.${userId}`,
        },
        (payload: RealtimePostgresChangesPayload<Bookmark>) => {
          const deletedBookmark = payload.old as Bookmark;
          setBookmarks((prev) => prev.filter((b) => b.id !== deletedBookmark.id));
        }
      )
      .subscribe();

    // Cleanup subscription on unmount
    return () => {
      supabase.removeChannel(channel);
    };
  }, [userId]);

  const handleAdd = (bookmark: Bookmark) => {
    // Local state is updated here, realtime will handle other tabs
    setBookmarks((prev) => {
      if (prev.some((b) => b.id === bookmark.id)) {
        return prev;
      }
      return [bookmark, ...prev];
    });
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

    // Local state is updated here, realtime will handle other tabs
    setBookmarks((prev) => prev.filter((b) => b.id !== id));
    setIsDeleting(null);
  };

  return (
    <div className="space-y-6">
      <AddBookmarkForm onAdd={handleAdd} userId={userId} />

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
