import React, { useState, useEffect, useRef } from 'react';
import { Search, Plus, Binary } from 'lucide-react';
import { api } from '../api';

export default function Header({
  onSelectSubreddit,
  onOpenCreatePost,
  onOpenDsaInspector,
  onSearchSelect,
  searchQuery,
  setSearchQuery,
  currentUserKarma
}) {
  const [searchResults, setSearchResults] = useState([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchRef = useRef(null);

  // Feature 3: Reddit Search via Hash Table Inverted Index
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      return;
    }

    const timer = setTimeout(async () => {
      try {
        setIsSearching(true);
        const data = await api.searchPosts(trimmed);
        setSearchResults(data.results || []);
        setShowDropdown(true);
      } catch (err) {
        console.error('Search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 200);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleInputChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    if (!val.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
    }
  };

  return (
    <header className="reddit-header">
      {/* Left: Reddit Brand Logo */}
      <div className="header-left">
        <div className="reddit-logo" onClick={() => onSelectSubreddit('all')}>
          <svg viewBox="0 0 20 20" className="snoo-svg" aria-hidden="true">
            <circle cx="10" cy="10" r="10" fill="#FF4500" />
            <circle cx="7" cy="9.5" r="1.4" fill="#FFFFFF" />
            <circle cx="13" cy="9.5" r="1.4" fill="#FFFFFF" />
            <path d="M7 13.5 Q10 15.8 13 13.5" stroke="#FFFFFF" strokeWidth="1.4" fill="none" strokeLinecap="round" />
            <circle cx="15.2" cy="4.2" r="1.2" fill="#FFFFFF" />
            <path d="M10 6 L13.8 4.2" stroke="#FFFFFF" strokeWidth="1.2" strokeLinecap="round" />
          </svg>
          <span className="reddit-title">
            reddit<span className="dsa-pill">DSA</span>
          </span>
        </div>
      </div>

      {/* Center: Pill Search Bar (Hash Table Inverted Index) */}
      <div className="header-search-container" ref={searchRef}>
        <div className="search-bar-wrapper">
          <div className="search-snoo-badge" aria-hidden="true">
            <Search size={13} color="#ffffff" />
          </div>
          <input
            type="text"
            className="reddit-search-input"
            placeholder="Search Reddit"
            title="Powered by C++ Hash Table O(1) Inverted Index"
            value={searchQuery}
            onChange={handleInputChange}
            onFocus={() => {
              if (searchQuery.trim() && searchResults.length > 0) {
                setShowDropdown(true);
              }
            }}
          />
        </div>

        {showDropdown && searchQuery.trim() && (
          <div className="search-dropdown-menu">
            <div className="dropdown-header">
              <span>Hash Table matches for "{searchQuery}"</span>
              <span className="dropdown-badge">{searchResults.length} found</span>
            </div>

            {isSearching ? (
              <div className="dropdown-loading">Searching hash buckets...</div>
            ) : searchResults.length === 0 ? (
              <div className="dropdown-empty">No matching posts found.</div>
            ) : (
              <div className="dropdown-list">
                {searchResults.map((post) => (
                  <div
                    key={post.id}
                    className="dropdown-item"
                    onClick={() => {
                      onSearchSelect(post);
                      setShowDropdown(false);
                    }}
                  >
                    <div className="dropdown-item-header">
                      <span className="item-sub">r/{post.subreddit}</span>
                      <span>u/{post.author}</span>
                      <span className="item-score">▲ {post.upvotes}</span>
                    </div>
                    <div className="dropdown-item-title">{post.title}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Right: Create, DSA Inspector, User Karma */}
      <div className="header-right">
        <button
          className="btn-pill-secondary"
          onClick={onOpenDsaInspector}
          title="Open DSA Visualizer & Diagnostics"
        >
          <Binary size={16} />
          <span>DSA Inspector</span>
        </button>

        <button
          className="btn-pill-primary"
          onClick={onOpenCreatePost}
          title="Create a new post"
        >
          <Plus size={16} />
          <span>Create</span>
        </button>

        <div className="user-karma-badge" title="Your Karma (Managed by Max Heap)">
          <span className="user-avatar-mini">🧙‍♂️</span>
          <div className="user-karma-info">
            <span className="user-handle">u/satoshi_dev</span>
            <span className="user-karma-val">
              {currentUserKarma ? currentUserKarma.toLocaleString() : '18,450'} karma
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
