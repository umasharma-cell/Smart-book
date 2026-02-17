import { createClient } from "@/lib/supabase/server";
import Link from "next/link";

export default async function Home() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="max-w-md w-full space-y-8 p-8 text-center">
        <div>
          <h1 className="text-4xl font-bold text-gray-900">Smart Bookmark</h1>
          <p className="mt-3 text-gray-600">
            Save, organize, and sync your bookmarks across devices
          </p>
        </div>
        {user ? (
          <Link
            href="/app"
            className="inline-block w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Go to App
          </Link>
        ) : (
          <Link
            href="/login"
            className="inline-block w-full px-4 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            Sign in with Google
          </Link>
        )}
      </div>
    </div>
  );
}
