import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

interface Post {
  id: string;
  title: string;
  summary?: string;
  excerpt?: string;
  image?: string;
  published_at?: string;
  category?: string;
}

const Blog: React.FC = () => {
  const [posts, setPosts] = useState<Post[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPosts = async () => {
      setIsLoading(true);
      try {
        // Backend uses 'articles' collection but routes might be /api/articles or /api/posts
        // Let's check routes.ts again to be sure which one to use for 'news' articles.
        // routes.ts has GET /api/blogs/:handle/articles
        const data = await api.get('/api/blogs/news/articles');
        setPosts(data);
      } catch (err: any) {
        console.error('Failed to fetch blog posts:', err);
        setError('Failed to load stories. Please try again later.');
      } finally {
        setIsLoading(false);
      }
    };

    fetchPosts();
  }, []);

  if (isLoading) {
    return (
      <div className="animate-in fade-in duration-500 space-y-16 pb-20">
        <div className="h-[300px] bg-stone-100 rounded-3xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[1, 2, 3].map(i => (
            <div key={i} className="aspect-[4/3] bg-stone-100 rounded-2xl animate-pulse" />
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="py-20 text-center space-y-4">
        <p className="text-stone-500">{error}</p>
        <button
          onClick={() => window.location.reload()}
          className="text-rose-500 font-medium border-b border-rose-500"
        >
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="animate-in fade-in duration-500 space-y-16 pb-20">
      {/* Blog Hero */}
      <div className="relative rounded-3xl overflow-hidden bg-pastel-green/30 h-[300px] flex items-center justify-center text-center px-4">
        <div className="max-w-2xl space-y-4">
          <span className="text-sm font-bold tracking-widest text-stone-500 uppercase">The Journal</span>
          <h1 className="text-4xl md:text-5xl font-serif font-bold text-stone-800">
            Stories of Calm & Creativity
          </h1>
          <p className="text-stone-600 text-lg">
            Musings on design, lifestyle, and finding beauty in the everyday.
          </p>
        </div>
        {/* Abstract Shapes */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-pastel-pink rounded-full blur-3xl opacity-40 -translate-y-1/2 translate-x-1/2"></div>
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-pastel-blue rounded-full blur-3xl opacity-40 translate-y-1/2 -translate-x-1/2"></div>
      </div>

      {posts.length > 0 && (
        <>
          {/* Featured Post (First one) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center group cursor-pointer">
            <div className="aspect-video w-full overflow-hidden rounded-2xl bg-stone-100">
              <img
                src={posts[0].image}
                alt={posts[0].title}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
            </div>
            <div className="space-y-4">
              <div className="flex items-center gap-4 text-sm text-stone-500">
                <span className="font-bold tracking-wider text-rose-400">{posts[0].category || 'STORY'}</span>
                <span>•</span>
                <span>{posts[0].published_at ? new Date(posts[0].published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent'}</span>
              </div>
              <h2 className="text-3xl font-serif font-bold text-stone-800 group-hover:text-rose-500 transition-colors">
                {posts[0].title}
              </h2>
              <p className="text-stone-600 leading-relaxed text-lg">
                {posts[0].summary || posts[0].excerpt}
              </p>
              <span className="inline-block text-stone-800 font-medium border-b border-stone-800 pb-0.5 group-hover:text-rose-500 group-hover:border-rose-500 transition-colors">
                Read Story
              </span>
            </div>
          </div>

          {/* Recent Posts Grid */}
          <div className="space-y-8">
            <h3 className="text-2xl font-serif font-bold text-stone-800 border-b border-stone-200 pb-4">
              Recent Articles
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {posts.slice(1).map((post) => (
                <div key={post.id} className="group cursor-pointer flex flex-col gap-4">
                  <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-stone-100 relative">
                    <div className="absolute inset-0 bg-stone-900/0 group-hover:bg-stone-900/5 transition-colors z-10" />
                    <img
                      src={post.image}
                      alt={post.title}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-3 text-xs text-stone-500">
                      <span className="font-bold tracking-wider text-rose-400">{post.category || 'STORY'}</span>
                      <span>•</span>
                      <span>{post.published_at ? new Date(post.published_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : 'Recent'}</span>
                    </div>
                    <h4 className="text-xl font-serif font-bold text-stone-800 group-hover:text-rose-500 transition-colors">
                      {post.title}
                    </h4>
                    <p className="text-sm text-stone-600 leading-relaxed">
                      {post.summary || post.excerpt}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}

      {/* Newsletter Signup */}
      <div className="bg-stone-900 text-pastel-cream rounded-3xl p-8 md:p-12 text-center space-y-6">
        <h3 className="text-3xl font-serif font-medium">Join the Community</h3>
        <p className="max-w-md mx-auto text-stone-400">
          Get weekly inspiration, exclusive offers, and a dose of calm delivered to your inbox.
        </p>
        <div className="flex max-w-sm mx-auto gap-2">
          <input
            type="email"
            placeholder="Your email address"
            className="flex-1 px-4 py-3 rounded-xl bg-stone-800 border border-stone-700 focus:outline-none focus:border-rose-400 text-white"
          />
          <button className="px-6 py-3 bg-rose-400 text-white rounded-xl font-medium hover:bg-rose-500 transition-colors">
            Subscribe
          </button>
        </div>
      </div>
    </div>
  );
};

export default Blog;