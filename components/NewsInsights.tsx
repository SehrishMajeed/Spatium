"use client";

import { useEffect, useRef, useState } from "react";

type Article = {
  title: string;
  description: string | null;
  urlToImage?: string | null;
  url: string;
  source: { name: string };
};

export function NewsInsights() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(10);
  const [infinite, setInfinite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const sentinel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch(`/api/news?page=${page}`, {
      signal: controller.signal,
    })
      .then(async (response) => {
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "Unable to load news. Please try again.");
        return data;
      })
      .then((data) => {
        setTotalPages(Math.max(1, Math.min(10, Math.ceil(data.totalResults / 10))));
        setArticles((previous) =>
          infinite && page > 1
            ? [...previous, ...data.articles]
            : data.articles
        );
      })
      .catch((err) => {
        if (!controller.signal.aborted) setError(err.message);
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false);
      });

    return () => controller.abort();
  }, [page, infinite]);

  function goToPage(next: number) {
    if (next === page || loading) return;
    setError("");
    setLoading(true);
    setPage(next);
  }

  useEffect(() => {
    if (!infinite || loading || error || page >= totalPages) return;

    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setLoading(true);
        setPage((previous) => Math.min(previous + 1, totalPages));
      }
    });

    if (sentinel.current) observer.observe(sentinel.current);

    return () => observer.disconnect();
  }, [infinite, loading, error, page, totalPages]);

  return (
    <section className="mx-auto max-w-[1400px] border-t border-[var(--line)] px-6 py-16">
      <p className="eyebrow">Industry insights</p>

      <h2 className="mb-6 text-3xl font-medium">
        Architecture News & Insights
      </h2>

      <button
        disabled={loading}
        className="mb-6 border border-[var(--line)] px-4 py-2"
        onClick={() => {
          setLoading(true);
          setError("");
          setPage(1);
          setInfinite(!infinite);
        }}
      >
        {infinite ? "Switch to page view" : "Switch to continuous scroll"}
      </button>

      <div className="news-editorial-grid">
        {articles.map((article, index) => (
          <article
            key={`${article.url}-${index}`}
            className="sp-news-card border border-[var(--line)] bg-[color:var(--sheet)] p-5"
          >
            <p className="text-xs text-[var(--muted)]">
              {article.source.name}
            </p>

            {article.urlToImage && (
  <div
    className="sp-news-image"
    role="img"
    aria-label={article.title}
    style={{ backgroundImage: `url("${article.urlToImage}")` }}
  />
)}
<h3 className="my-3 text-lg font-medium">
              {article.title}
            </h3>

            <p className="text-sm text-[var(--muted)]">
              {article.description}
            </p>

            <a
              href={article.url}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-4 inline-block text-[var(--blue)]"
            >
              Read article →
            </a>
          </article>
        ))}
      </div>

      {loading && <p className="py-4">Loading news...</p>}
      {error && <p className="py-4 text-red-600">{error}</p>}

      {!infinite && (
        <div className="news-pagination">
          <button
            disabled={page === 1 || loading}
            onClick={() => goToPage(page - 1)}
            className="border px-4 py-2 disabled:opacity-40"
          >
            Previous
          </button>

          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n} aria-current={page === n ? "page" : undefined}
              disabled={loading}
              onClick={() => goToPage(n)}
              className={`border px-3 py-2 ${
                page === n ? "bg-[var(--blue)] text-white" : ""
              }`}
            >
              {n}
            </button>
          ))}

          <button
            disabled={page >= totalPages || loading}
            onClick={() => goToPage(page + 1)}
            className="border px-4 py-2 disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}

      {infinite && <div ref={sentinel} className="h-8" />}
    </section>
  );
}