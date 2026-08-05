import React from 'react';
import { Card } from '../ui/Card';
import { ExternalLink, Newspaper } from 'lucide-react';
import type { NewsArticle } from '../../types/company';

interface NewsListProps {
  articles: NewsArticle[];
}

export const NewsList: React.FC<NewsListProps> = React.memo(({ articles }) => {
  if (!articles || articles.length === 0) {
    return (
      <div className="py-8 text-center text-xs text-[#808080] bg-[#171717] rounded-xl border border-[#2A2A2A]">
        No recent news articles found for this company.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div>
        <h3 className="text-base font-bold text-white">Latest Company News & Market Coverage</h3>
        <p className="text-xs text-[#808080]">Real-time publisher coverage and financial headlines</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {articles.map((article, idx) => (
          <Card key={idx} className="flex flex-col justify-between p-4 space-y-3 hover:border-[#3E3E3E] transition-all">
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-[10px] text-[#808080]">
                  <Newspaper className="w-3 h-3 text-[#22C55E]" />
                  <span className="font-bold text-white">{article.publisher}</span>
                  <span>•</span>
                  <span>{article.publishedTime}</span>
                </div>
                <h4 className="font-bold text-white text-sm leading-snug line-clamp-2">
                  {article.headline}
                </h4>
              </div>

              {article.thumbnail && (
                <img
                  src={article.thumbnail}
                  alt="News thumbnail"
                  className="w-16 h-16 rounded-lg object-cover border border-[#2A2A2A] shrink-0"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              )}
            </div>

            <p className="text-xs text-[#B3B3B3] line-clamp-2 leading-relaxed">
              {article.summary}
            </p>

            <div className="pt-2 border-t border-[#2A2A2A] flex justify-end">
              <a
                href={article.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-1 text-xs font-semibold text-white hover:underline"
              >
                <span>Read Full Article</span>
                <ExternalLink className="w-3 h-3 text-[#808080]" />
              </a>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
});

NewsList.displayName = 'NewsList';
