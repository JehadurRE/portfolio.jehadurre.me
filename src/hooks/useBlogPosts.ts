import { useState, useEffect } from 'react';
import { blogApi, type BlogPost } from '../lib/supabase';
import { fallbackBlogPosts } from '../data/portfolio';

export const useBlogPosts = () => {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await blogApi.getPublished();
      setPosts(data.length > 0 ? data : fallbackBlogPosts);
    } catch (err: unknown) {
      console.error('Error fetching blog posts:', err);
      setPosts(fallbackBlogPosts);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, []);

  return { posts, loading, error, fetchPosts };
};
