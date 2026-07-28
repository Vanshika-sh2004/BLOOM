import { useEffect, useState } from "react";
import { ArrowLeft, BookOpen, Clock, Sparkles } from "lucide-react";
import { api } from "../api";
import { Flower } from "../components/Decor";

function BlogCard({ blog, onOpen, delay }) {
  return (
    <button
      onClick={() => onOpen(blog.id)}
      style={{ animationDelay: `${delay}ms` }}
      className="group text-left glass rounded-[1.75rem] overflow-hidden border border-white/60 shadow-[0_12px_40px_-18px_rgba(139,90,60,0.4)] hover:-translate-y-1.5 transition-all duration-300 animate-fade-up"
    >
      <div
        className="relative h-36 flex items-center justify-center"
        style={{ background: `linear-gradient(135deg, ${blog.cover}, #f5e9d7)` }}
      >
        <Flower petal={blog.cover} className="w-20 h-20 opacity-80 group-hover:animate-sway" />
        <span className="absolute top-3 left-3 bg-white/80 text-brown-600 text-xs font-medium rounded-full px-3 py-1">
          {blog.category}
        </span>
      </div>
      <div className="p-5">
        <h3 className="text-lg font-display font-semibold text-brown-700 group-hover:text-brand-600 transition">
          {blog.title}
        </h3>
        <p className="text-sm text-brown-500 mt-1.5 line-clamp-3">{blog.excerpt}</p>
        <div className="flex items-center gap-1 text-xs text-brown-400 mt-3">
          <Clock className="w-3.5 h-3.5" /> {blog.read_minutes} min read
        </div>
      </div>
    </button>
  );
}

export default function Blogs() {
  const [items, setItems] = useState([]);
  const [active, setActive] = useState(null);
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    api("/blogs")
      .then((d) => setItems(d.items || []))
      .catch(() => setItems([]));
  }, []);

  async function open(id) {
    const blog = await api(`/blogs/${id}`);
    setActive(blog);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  const categories = ["All", ...new Set(items.map((b) => b.category))];
  const visible = filter === "All" ? items : items.filter((b) => b.category === filter);

  if (active) {
    return (
      <div className="max-w-3xl mx-auto animate-fade-up">
        <button
          onClick={() => setActive(null)}
          className="flex items-center gap-2 text-brown-500 hover:text-brand-600 mb-5"
        >
          <ArrowLeft className="w-4 h-4" /> Back to articles
        </button>
        <div
          className="h-48 rounded-[2rem] flex items-center justify-center mb-6"
          style={{ background: `linear-gradient(135deg, ${active.cover}, #f5e9d7)` }}
        >
          <Flower petal={active.cover} className="w-28 h-28 opacity-80 animate-float" />
        </div>
        <span className="bg-brand-100 text-brand-600 text-xs font-medium rounded-full px-3 py-1">
          {active.category}
        </span>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-brown-700 mt-3">
          {active.title}
        </h1>
        <div className="flex items-center gap-1 text-sm text-brown-400 mt-2">
          <Clock className="w-4 h-4" /> {active.read_minutes} min read
        </div>
        <div className="prose prose-lg mt-6 text-brown-600 whitespace-pre-wrap leading-relaxed text-lg">
          {active.body}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="animate-fade-up">
        <h1 className="text-4xl font-display font-bold text-brown-700 text-shadow-soft flex items-center gap-3">
          <BookOpen className="w-9 h-9 text-amber-500" /> Wellness Journal
        </h1>
        <p className="text-brown-400 text-lg mt-1">
          Stories, science and tips to help you bloom.
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        {categories.map((c) => (
          <button
            key={c}
            onClick={() => setFilter(c)}
            className={`rounded-full px-5 py-2 text-sm font-medium transition ${
              filter === c
                ? "bg-brown-500 text-white shadow"
                : "bg-white/70 text-brown-500 hover:bg-cream-200"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((b, i) => (
          <BlogCard key={b.id} blog={b} onOpen={open} delay={i * 80} />
        ))}
      </div>

      {visible.length === 0 && (
        <p className="text-brown-300 flex items-center gap-2">
          <Sparkles className="w-4 h-4" /> No articles here yet.
        </p>
      )}
    </div>
  );
}
