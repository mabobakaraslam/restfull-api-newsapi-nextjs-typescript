//File: app/page.tsx located in root directry

"use client"

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import InfiniteScroll from "react-infinite-scroll-component";

interface Article {
  source: { id: string | null; name: string };
  author: string | null;
  title: string;
  description: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
}

interface NewsResponse {
  status: string;
  totalResults: number;
  articles: Article[];
}

const PAGE_SIZE = 6;

export default function Page() {

  const [articles, setArticles] = useState<Article[]>([]);
  const [page, setPage] = useState(1);

  const [totalPages, setTotalPages] = useState(0);
  const [totalResults, setTotalResults] = useState(0);
  const [status, setStatus] = useState("");

  const [loading, setLoading] = useState(false);

  // Prevent duplicate API requests
  const loadingRef = useRef(false);

  // Fetch news from API
  const fetchNews = useCallback(
    async (targetPage: number, append: boolean) => {

      if (loadingRef.current) return;

      loadingRef.current = true;
      setLoading(true);

      try {
        const response = await fetch(
          `/api/news?page=${targetPage}&pageSize=${PAGE_SIZE}`
        );

        const data= await response.json();

        setStatus(data.status);
        setTotalResults(data.totalResults);

        setTotalPages(
          Math.ceil(data.totalResults / PAGE_SIZE)
        );

        // Append or replace articles
        setArticles((prev) =>
          append
            ? [...prev, ...data.articles]
            : data.articles
        );

        setPage(targetPage);

      } catch (error) {

        console.error("News fetching error:", error);

      } finally {

        loadingRef.current = false;
        setLoading(false);

      }

    },
    []
  );


  // Initial API call
useEffect(() => {
  Promise.resolve().then(() => {
    fetchNews(1, false);
  });
}, [fetchNews]);

  // Load next page (Infinite Scroll)
  const loadMore = async () => {
    if (page >= totalPages) return;
    const nextPage = page + 1;
    await fetchNews(nextPage, true);
  };

  return (

    <div>

      <h1>Basics for RestFull API</h1>

      <p><b>Status:</b> {status}</p>

      <p><b>Total Results:</b> {totalResults}</p>

      <p><b>Loaded Articles:</b> {articles.length}</p>


      {/* Pagination */}
      <div className="flex flex-wrap items-center gap-2 mt-6 mb-6">

        <button
          disabled={page <= 1 || loading}
          onClick={() => fetchNews(page - 1, false)}
          className="px-4 py-2 border rounded disabled:opacity-50"
        >
          Previous
        </button>


        {/* Dynamic Page Numbers */}
        {Array.from(
          { length: totalPages },
          (_, index) => index + 1
        ).map((pageNumber) => (

          <button
            key={pageNumber}
            disabled={loading}
            onClick={() => fetchNews(pageNumber, false)}
            className={`px-4 py-2 border rounded transition-colors ${
              page === pageNumber
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-gray-700 hover:bg-gray-100"
            }`}
          >
            {pageNumber}
          </button>

        ))}


        <button
          disabled={page >= totalPages || loading}
          onClick={() => fetchNews(page + 1, false)}
          className="px-4 py-2 border rounded disabled:opacity-50"
        >
          Next
        </button>

      </div>


      {/* Infinite Scroll */}
      <InfiniteScroll

        dataLength={articles.length}

        next={loadMore}

        hasMore={page < totalPages}

        loader={

          <div className="flex justify-center items-center gap-1 py-8">

            <span className="text-gray-600 font-medium">
              Loading more news
            </span>

            <span className="inline-block text-2xl font-bold text-blue-600 animate-bounce [animation-delay:0ms]">
              .
            </span>

            <span className="inline-block text-2xl font-bold text-blue-600 animate-bounce [animation-delay:150ms]">
              .
            </span>

            <span className="inline-block text-2xl font-bold text-blue-600 animate-bounce [animation-delay:300ms]">
              .
            </span>

          </div>

        }

        endMessage={

          <p className="text-center py-8 text-gray-500 font-semibold">
            No more articles
          </p>

        }

      >

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

          {articles.map((elem, index) => (

            <div
              key={elem.url || index}
              className="bg-white border rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-shadow"
            >

              {elem.urlToImage && (

                <Image
                  src={elem.urlToImage}
                  alt={elem.title}
                  width={600}
                  height={350}
                  className="w-full h-48 object-cover rounded"
                  unoptimized
                />

              )}

              <div className="p-4">

                <h2 className="text-xl font-bold text-gray-800 mb-3">
                  {elem.title}
                </h2>

                <div className="flex flex-wrap items-center gap-3 text-sm text-gray-500 mb-3">

                  <span>
                    <b>Author:</b> {elem.author}
                  </span>

                  <span>
                    <b>Date:</b>{" "}
                    {new Date(elem.publishedAt).toLocaleDateString(
                      "en-PK",
                      {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      }
                    )}
                  </span>

                </div>

                <p className="text-gray-600 text-sm leading-6 mb-4">
                  {elem.description}
                </p>

                <a
                  href={elem.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block text-blue-600 font-semibold hover:underline"
                >
                  Read More →
                </a>

              </div>

            </div>

          ))}

        </div>

      </InfiniteScroll>

    </div>

  );

}
