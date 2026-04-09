import HomePageClient from "./home-client";
import { getHomeContent } from "@/lib/server/home-fetch";

/** Server shell so Tailwind + layout paint on first HTML response (avoids unstyled home until client nav). */
export default async function HomePage() {
  const content = await getHomeContent();

  return (
    <div className="w-full min-h-0 flex-1">
      <HomePageClient initialContent={content} />
    </div>
  );
}
