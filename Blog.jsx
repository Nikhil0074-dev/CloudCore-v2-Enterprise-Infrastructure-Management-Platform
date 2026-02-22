import { useState } from "react";
import { Link } from "react-router-dom";
import useFetch from "../hooks/useFetch";

const CATEGORIES = ["All", "News", "Tutorial", "Case Study", "Product", "Engineering", "Company"];

const PostCard = ({ post }) => (
  <Link to={`/blog/${post.slug}`} className="group bg-cc-surface border border-cc-border rounded-2xl overflow-hidden hover:border-cc-accent/40 transition-all duration-200 flex flex-col">
    <div className="h-40 bg-gradient-to-br from-cc-surface2 to-cc-bg flex items-center justify-center text-5xl">
      {{ News: "📰", Tutorial: "📖", "Case Study": "📊", Product: "⚡", Engineering: "⚙️", Company: "🏢" }[post.category] || "📝"}
    </div>
    <div className="p-5 flex flex-col flex-1">
      <div className="flex items-center gap-2 mb-3">
        <span className="text-[10px] font-black uppercase tracking-widest text-cc-accent">{post.category}</span>
        <span className="text-cc-muted text-[10px]">·</span>
        <span className="text-cc-muted text-[10px]">{post.readTime || 5} min read</span>
      </div>
      <h3 className="font-black text-sm leading-snug mb-2 group-hover:text-cc-accent transition-colors">{post.title}</h3>
      <p className="text-cc-muted text-xs leading-relaxed flex-1">{post.excerpt}</p>
      <div className="flex items-center justify-between mt-4 text-[10px] text-cc-muted">
        <span>{post.author?.name}</span>
        <span>{post.publishedAt ? new Date(post.publishedAt).toLocaleDateString() : ""}</span>
      </div>
    </div>
  </Link>
);

const Blog = () => {
  const [category, setCategory] = useState("All");
  const [search,   setSearch]   = useState("");

  const { data, loading, error, refetch } = useFetch("/blog", {
    ...(category !== "All" && { category }),
    ...(search && { search }),
  });

  const posts = data?.posts || [];

  return (
    <div className="min-h-screen bg-cc-bg text-white py-16 px-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="mb-12">
          <h1 className="text-5xl font-black tracking-tight mb-3">CloudCore Blog</h1>
          <p className="text-cc-muted text-lg">Infrastructure insights, tutorials, and engineering deep-dives.</p>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-10">
          <div className="flex gap-2 flex-wrap">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                onClick={() => { setCategory(c); }}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  category === c
                    ? "bg-cc-accent text-cc-bg"
                    : "bg-cc-surface border border-cc-border text-cc-muted hover:text-white"
                }`}
              >
                {c}
              </button>
            ))}
          </div>
          <input
            type="search"
            placeholder="Search posts…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="sm:ml-auto bg-cc-surface border border-cc-border rounded-xl px-4 py-2 text-sm text-white placeholder-cc-muted focus:outline-none focus:border-cc-accent transition-colors w-full sm:w-64"
          />
        </div>

        {loading && (
          <div className="flex items-center justify-center py-24">
            <div className="w-8 h-8 border-2 border-cc-accent border-t-transparent rounded-full animate-spin" />
          </div>
        )}

        {error && (
          <div className="text-center py-16">
            <p className="text-cc-muted">Failed to load posts.</p>
          </div>
        )}

        {!loading && posts.length === 0 && (
          <div className="text-center py-16">
            <p className="text-cc-muted">No posts found.</p>
          </div>
        )}

        {!loading && posts.length > 0 && (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {posts.map((p) => <PostCard key={p._id} post={p} />)}
          </div>
        )}

        {data?.pagination && data.pagination.totalPages > 1 && (
          <div className="flex justify-center gap-2 mt-12">
            {Array.from({ length: data.pagination.totalPages }, (_, i) => (
              <button
                key={i}
                onClick={() => refetch({ page: i + 1 })}
                className={`w-9 h-9 rounded-lg text-sm font-bold transition-colors ${
                  data.pagination.page === i + 1
                    ? "bg-cc-accent text-cc-bg"
                    : "bg-cc-surface border border-cc-border text-cc-muted hover:text-white"
                }`}
              >
                {i + 1}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Blog;
