import { posts } from "./db";
import { fetchGitHubPosts, fetchHuggingFacePosts, fetchRedditPosts } from "./fetchers";
import type { Post } from "./types";

export async function updateContent(env: Env): Promise<void> {
  const date = new Date();
  date.setDate(date.getDate() - 7);
  const lastWeekDate = date.toISOString().slice(0, 10);

  const [huggingFacePosts, gitHubPosts, redditPosts] = await Promise.all([
    fetchHuggingFacePosts(),
    fetchGitHubPosts(lastWeekDate),
    fetchRedditPosts(),
  ]);

  const allPosts: Post[] = [...huggingFacePosts, ...gitHubPosts, ...redditPosts];

  for (const post of allPosts) {
    try {
      await posts.upsert(env, post);
    } catch (err) {
      console.error(`Error upserting post ${post.id}:`, err);
    }
  }

  console.log(`Updated ${allPosts.length} posts total`);
}
