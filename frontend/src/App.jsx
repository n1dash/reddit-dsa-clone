import React, { useState, useEffect, useCallback, useMemo } from 'react';
import './App.css';
import Header from './components/Header';
import SidebarLeft from './components/SidebarLeft';
import SidebarRight from './components/SidebarRight';
import PostFeed from './components/PostFeed';
import CreatePostModal from './components/CreatePostModal';
import CreateSubredditModal from './components/CreateSubredditModal';
import DsaInspectorModal from './components/DsaInspectorModal';
import { api } from './api';

export default function App() {
  const [treeData, setTreeData] = useState(null);
  const [subredditsFlat, setSubredditsFlat] = useState([]);
  const [activeSubreddit, setActiveSubreddit] = useState('all');

  const [leaderboard, setLeaderboard] = useState([]);
  const [posts, setPosts] = useState([]);

  const [activeFilter, setActiveFilter] = useState('trending');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchActiveQuery, setSearchActiveQuery] = useState('');

  const [dsaStats, setDsaStats] = useState(null);
  const [currentUserKarma, setCurrentUserKarma] = useState(18450);
  const [backendError, setBackendError] = useState('');

  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isCreateSubredditOpen, setIsCreateSubredditOpen] = useState(false);
  const [isDsaInspectorOpen, setIsDsaInspectorOpen] = useState(false);
  const [myPostIds, setMyPostIds] = useState(() => {
    try {
      const saved = localStorage.getItem('reddit_dsa_my_posts');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const loadInitialData = useCallback(async () => {
    try {
      setBackendError('');
      const [tree, flat, board, stats] = await Promise.all([
        api.getSubredditTree(),
        api.getAllSubredditsFlat(),
        api.getKarmaLeaderboard(),
        api.getDsaStats()
      ]);

      setTreeData(tree);
      setSubredditsFlat(flat);
      setLeaderboard(board);
      setDsaStats(stats);

      if (board && board.length > 0) {
        setCurrentUserKarma(board[0].karma);
      }
    } catch (err) {
      console.error('Error loading initial data from C++ server:', err);
      setBackendError('Unable to reach the C++ backend at http://localhost:8080.');
    }
  }, []);

  const loadPosts = useCallback(async () => {
    try {
      if (activeFilter === 'trending') {
        const trending = await api.getTrendingPosts();
        setPosts(trending);
      } else {
        const subPosts = await api.getPosts(activeSubreddit);
        setPosts(subPosts);
      }
    } catch (err) {
      console.error('Error fetching posts:', err);
    }
  }, [activeSubreddit, activeFilter]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadInitialData();
  }, [loadInitialData]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadPosts();
  }, [loadPosts]);

  const activeSubredditInfo = useMemo(() => {
    if (subredditsFlat.length === 0) return null;
    const found = subredditsFlat.find((s) => s.name === activeSubreddit);
    return found || { name: activeSubreddit, title: activeSubreddit, members: 54000000 };
  }, [activeSubreddit, subredditsFlat]);

  const handleSelectSubreddit = (name) => {
    setActiveSubreddit(name);
    setSearchActiveQuery('');
    setSearchQuery('');
    setActiveFilter(name === 'all' ? 'trending' : 'community');
  };

  const handleVoteSuccess = async () => {
    try {
      const [board, stats] = await Promise.all([
        api.getKarmaLeaderboard(),
        api.getDsaStats(),
        loadPosts()
      ]);
      setLeaderboard(board);
      setDsaStats(stats);
      if (board && board.length > 0) {
        setCurrentUserKarma(board[0].karma);
      }
    } catch (err) {
      console.error('Error updating after vote:', err);
    }
  };

  const handlePostCreated = async (newPost) => {
    if (newPost && newPost.id) {
      setMyPostIds((prev) => {
        const next = prev.includes(newPost.id) ? prev : [...prev, newPost.id];
        try {
          localStorage.setItem('reddit_dsa_my_posts', JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
    }
    await loadInitialData();
    await loadPosts();
  };

  const handleDeletePost = async (post) => {
    const confirmed = window.confirm(`Delete post "${post.title}"?`);
    if (!confirmed) return;

    try {
      setBackendError('');
      await api.deletePost(post.id);
      setMyPostIds((prev) => {
        const next = prev.filter((id) => id !== post.id);
        try {
          localStorage.setItem('reddit_dsa_my_posts', JSON.stringify(next));
        } catch {
          // Ignore storage errors
        }
        return next;
      });
      await loadInitialData();
      await loadPosts();
    } catch (err) {
      console.error('Error deleting post:', err);
      setBackendError(err.message || 'Failed to delete post.');
    }
  };

  const handleSubredditCreated = async (newSubName) => {
    const [tree, flat] = await Promise.all([
      api.getSubredditTree(),
      api.getAllSubredditsFlat()
    ]);
    setTreeData(tree);
    setSubredditsFlat(flat);
    handleSelectSubreddit(newSubName);
  };

  const handleDeleteSubreddit = async (subName) => {
    if (!subName || subName === 'all') return;
    const confirmed = window.confirm(
      `Delete r/${subName} and any child communities under it? This will also remove its posts.`
    );
    if (!confirmed) return;

    try {
      const res = await api.deleteSubreddit(subName);
      await loadInitialData();
      const deletedList = res.deleted || [subName];
      if (deletedList.includes(activeSubreddit)) {
        handleSelectSubreddit('all');
      } else {
        loadPosts();
      }
    } catch (err) {
      console.error('Error deleting subreddit:', err);
    }
  };

  const handleToggleMembership = async (subName, currentlyJoined) => {
    if (!subName || subName === 'all') return;
    try {
      await api.toggleSubredditMembership(subName, currentlyJoined ? 'leave' : 'join');
      const [tree, flat] = await Promise.all([
        api.getSubredditTree(),
        api.getAllSubredditsFlat()
      ]);
      setTreeData(tree);
      setSubredditsFlat(flat);
    } catch (err) {
      console.error('Error updating subreddit membership:', err);
    }
  };

  const handleSearchSelect = (post) => {
    setPosts([post]);
    setSearchActiveQuery(post.title);
  };

  const handleClearSearch = () => {
    setSearchActiveQuery('');
    setSearchQuery('');
    loadPosts();
  };

  return (
    <div className="reddit-app-wrapper">
      <Header
        onSelectSubreddit={handleSelectSubreddit}
        onOpenCreatePost={() => setIsCreatePostOpen(true)}
        onOpenDsaInspector={() => setIsDsaInspectorOpen(true)}
        onSearchSelect={handleSearchSelect}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        currentUserKarma={currentUserKarma}
      />

      <div className="reddit-main-layout">
        <SidebarLeft
          treeData={treeData}
          activeSubreddit={activeSubreddit}
          onSelectSubreddit={handleSelectSubreddit}
          onOpenCreateSubreddit={() => setIsCreateSubredditOpen(true)}
          onDeleteSubreddit={handleDeleteSubreddit}
          treeStats={dsaStats?.naryTree}
        />

        <main className="reddit-center-feed">
          {backendError && (
            <div className="offline-banner">
              <span>{backendError}</span>
              <button className="btn-retry-banner" onClick={loadInitialData}>
                Retry
              </button>
            </div>
          )}

          <PostFeed
            posts={posts}
            activeSubreddit={activeSubreddit}
            activeFilter={activeFilter}
            setActiveFilter={setActiveFilter}
            onVoteSuccess={handleVoteSuccess}
            onDeletePost={handleDeletePost}
            myPostIds={myPostIds}
            currentUser="satoshi_dev"
            searchActiveQuery={searchActiveQuery}
            onClearSearch={handleClearSearch}
          />
        </main>

        <SidebarRight
          leaderboard={leaderboard}
          activeSubredditInfo={activeSubredditInfo}
          onVoteRecorded={handleVoteSuccess}
          onDeleteSubreddit={handleDeleteSubreddit}
          onToggleMembership={handleToggleMembership}
          heapStats={dsaStats?.maxHeap}
        />
      </div>

      <CreatePostModal
        isOpen={isCreatePostOpen}
        onClose={() => setIsCreatePostOpen(false)}
        onPostCreated={handlePostCreated}
        subredditsList={subredditsFlat}
        activeSubreddit={activeSubreddit}
      />

      <CreateSubredditModal
        isOpen={isCreateSubredditOpen}
        onClose={() => setIsCreateSubredditOpen(false)}
        onSubredditCreated={handleSubredditCreated}
        subredditsList={subredditsFlat}
      />

      <DsaInspectorModal
        isOpen={isDsaInspectorOpen}
        onClose={() => setIsDsaInspectorOpen(false)}
      />
    </div>
  );
}
