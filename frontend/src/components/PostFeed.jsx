import React, { useState } from 'react';
import {
  ArrowBigUp,
  ArrowBigDown,
  MessageSquare,
  Share2,
  Flame,
  FolderTree,
  Sparkles,
  Check,
  Trash2
} from 'lucide-react';
import { api } from '../api';

export default function PostFeed({
  posts,
  activeSubreddit,
  activeFilter,
  setActiveFilter,
  onVoteSuccess,
  onDeletePost,
  myPostIds = [],
  currentUser = 'satoshi_dev',
  searchActiveQuery,
  onClearSearch
}) {
  const [votingMap, setVotingMap] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [toastMessage, setToastMessage] = useState('');

  const handleVote = async (post, direction) => {
    try {
      const currentVote = votingMap[post.id];
      if (currentVote === direction) return;

      setVotingMap((prev) => ({ ...prev, [post.id]: direction }));
      await api.votePost(post.id, direction);

      const karmaDelta = direction === 'up' ? '+10' : '-10';
      setToastMessage(`u/${post.author} karma ${karmaDelta} updated in C++ Max Heap`);
      setTimeout(() => setToastMessage(''), 2800);

      if (onVoteSuccess) {
        onVoteSuccess(post.id, direction);
      }
    } catch (err) {
      console.error('Failed to vote:', err);
    }
  };

  const handleShare = (postId) => {
    setCopiedId(postId);
    setTimeout(() => setCopiedId(null), 1800);
  };

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return 'just now';
    const now = Math.floor(Date.now() / 1000);
    const diff = Math.max(0, now - timestamp);
    if (diff < 60) return `${diff}s ago`;
    if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
    if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
    return `${Math.floor(diff / 86400)}d ago`;
  };

  return (
    <div className="reddit-feed-column">
      {toastMessage && (
        <div className="feed-dsa-toast">
          <Sparkles size={15} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Minimal Sort Toolbar */}
      <div className="feed-toolbar">
        <div className="feed-filter-tabs">
          <button
            className={`filter-tab ${activeFilter === 'trending' ? 'active' : ''}`}
            onClick={() => setActiveFilter('trending')}
            title="Sorted by C++ Priority Queue"
          >
            <Flame size={15} />
            <span>Best / Trending</span>
          </button>

          {activeSubreddit !== 'all' && (
            <button
              className={`filter-tab ${activeFilter === 'community' ? 'active' : ''}`}
              onClick={() => setActiveFilter('community')}
              title="Filtered by Subreddit N-ary Tree"
            >
              <FolderTree size={15} />
              <span>r/{activeSubreddit}</span>
            </button>
          )}

          <button
            className={`filter-tab ${activeFilter === 'all' ? 'active' : ''}`}
            onClick={() => setActiveFilter('all')}
          >
            <span>All Posts</span>
          </button>
        </div>

        {searchActiveQuery && (
          <div className="search-active-pill">
            <span>Search: "{searchActiveQuery}"</span>
            <button className="btn-clear-search" onClick={onClearSearch} title="Clear search">
              ✕
            </button>
          </div>
        )}
      </div>

      {/* Post List */}
      <div className="feed-posts-container">
        {posts && posts.length > 0 ? (
          posts.map((post) => {
            const userVote = votingMap[post.id];
            const netScore = post.upvotes - post.downvotes;

            return (
              <article key={post.id} className="reddit-post-card">
                <div className="post-meta-row">
                  <span className="post-sub-avatar">r/</span>
                  <span className="post-subreddit-badge">r/{post.subreddit}</span>
                  <span className="meta-separator">•</span>
                  <span>{formatTimeAgo(post.createdAt)}</span>
                  <span className="meta-separator">•</span>
                  <span>u/{post.author}</span>
                  {post.flair && <span className="post-flair-tag">{post.flair}</span>}
                </div>

                <h3 className="post-title">{post.title}</h3>
                <p className="post-body-text">{post.content}</p>

                <div className="post-footer-row">
                  <div className="action-buttons-group">
                    <div
                      className={`vote-pill ${
                        userVote === 'up' ? 'upvoted' : userVote === 'down' ? 'downvoted' : ''
                      }`}
                    >
                      <button
                        className="vote-btn upvote"
                        onClick={() => handleVote(post, 'up')}
                        title="Upvote (+10 Author Karma in Max Heap)"
                        aria-label="Upvote"
                      >
                        <ArrowBigUp size={18} />
                      </button>
                      <span className="vote-score">{netScore}</span>
                      <button
                        className="vote-btn downvote"
                        onClick={() => handleVote(post, 'down')}
                        title="Downvote (-10 Author Karma in Max Heap)"
                        aria-label="Downvote"
                      >
                        <ArrowBigDown size={18} />
                      </button>
                    </div>

                    <button className="post-action-btn">
                      <MessageSquare size={15} />
                      <span>{post.commentsCount}</span>
                    </button>

                    <button className="post-action-btn" onClick={() => handleShare(post.id)}>
                      {copiedId === post.id ? <Check size={15} /> : <Share2 size={15} />}
                      <span>{copiedId === post.id ? 'Copied' : 'Share'}</span>
                    </button>

                    {onDeletePost && (post.author === currentUser || myPostIds.includes(post.id)) && (
                      <button
                        className="post-action-btn delete-btn"
                        onClick={() => onDeletePost(post)}
                        title="Delete your post"
                      >
                        <Trash2 size={15} />
                        <span>Delete</span>
                      </button>
                    )}
                  </div>

                  <span className="post-dsa-meta">
                    #{post.id}
                    {post.trendingScore > 0 ? ` · Score ${post.trendingScore.toFixed(0)}` : ''}
                  </span>
                </div>
              </article>
            );
          })
        ) : (
          <div className="feed-empty-state">
            <div className="empty-icon">📭</div>
            <h4>No posts found</h4>
            <p>Try switching communities or clearing your search.</p>
          </div>
        )}
      </div>
    </div>
  );
}
