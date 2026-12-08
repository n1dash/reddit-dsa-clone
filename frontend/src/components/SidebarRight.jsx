import React, { useState } from 'react';
import { Sparkles, Zap, LogOut, UserPlus, Trash2 } from 'lucide-react';
import { api } from '../api';

export default function SidebarRight({
  leaderboard,
  activeSubredditInfo,
  onVoteRecorded,
  onDeleteSubreddit,
  onToggleMembership,
  heapStats
}) {
  const [boostingUser, setBoostingUser] = useState(null);
  const [boostMessage, setBoostMessage] = useState('');

  // Trigger an upvote on post #102 to demonstrate C++ Max Heap siftUp
  const handleSimulateKarmaBoost = async () => {
    try {
      setBoostingUser('bjarne_fan');
      await api.votePost(102, 'up');
      setBoostMessage('Max Heap sifted up in O(log N)!');
      if (onVoteRecorded) onVoteRecorded();
      setTimeout(() => setBoostMessage(''), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setBoostingUser(null);
    }
  };

  return (
    <aside className="reddit-sidebar-right">
      {/* Community Info Card (shown when viewing a specific subreddit) */}
      {activeSubredditInfo && activeSubredditInfo.name !== 'all' && (
        <div className="sidebar-card">
          <div className="card-section-label">About Community</div>

          <div className="community-title-row">
            <span>{activeSubredditInfo.icon || '🌐'}</span>
            <span>r/{activeSubredditInfo.name}</span>
          </div>

          <p className="community-desc">
            {activeSubredditInfo.description || 'Welcome to this community!'}
          </p>

          <div className="community-meta-grid">
            <div className="meta-item">
              <span className="meta-val">
                {activeSubredditInfo.members
                  ? activeSubredditInfo.members.toLocaleString()
                  : '0'}
              </span>
              <span className="meta-lbl">Members</span>
            </div>
            <div className="meta-item">
              <span className="meta-val">
                {activeSubredditInfo.parent ? `r/${activeSubredditInfo.parent}` : 'Root'}
              </span>
              <span className="meta-lbl">Parent Node</span>
            </div>
          </div>

          <div className="community-actions-row">
            {onToggleMembership && (
              <button
                className={activeSubredditInfo.joined === false ? 'btn-join-community' : 'btn-leave-community'}
                onClick={() => onToggleMembership(activeSubredditInfo.name, activeSubredditInfo.joined !== false)}
              >
                {activeSubredditInfo.joined === false ? (
                  <>
                    <UserPlus size={14} />
                    <span>Join</span>
                  </>
                ) : (
                  <>
                    <LogOut size={14} />
                    <span>Joined</span>
                  </>
                )}
              </button>
            )}

            {onDeleteSubreddit && (
              <button
                className="btn-delete-community"
                title={`Delete r/${activeSubredditInfo.name}`}
                onClick={() => onDeleteSubreddit(activeSubredditInfo.name)}
              >
                <Trash2 size={14} />
                <span>Delete</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Karma Leaderboard Card (Max Heap) — styled like Popular Communities */}
      <div className="sidebar-card">
        <div className="card-section-label">
          <span>Karma Leaderboard</span>
          <span>Max Heap ({heapStats?.heapSize || leaderboard.length})</span>
        </div>

        {boostMessage && (
          <div className="heap-toast-msg">
            <Sparkles size={13} />
            <span>{boostMessage}</span>
          </div>
        )}

        <div className="leaderboard-list">
          {leaderboard && leaderboard.length > 0 ? (
            leaderboard.map((user, idx) => (
              <div key={user.username} className="leaderboard-item">
                <div className="leaderboard-item-left">
                  <div className="user-avatar-circle">{user.avatar || '👤'}</div>
                  <div className="user-details">
                    <div className="user-name-row">
                      <span className="user-name">u/{user.username}</span>
                      {idx === 0 && (
                        <span className="root-pill" title="Max Heap Root [0]">
                          Root
                        </span>
                      )}
                    </div>
                    <span className="user-karma-sub">
                      {user.karma.toLocaleString()} karma
                    </span>
                  </div>
                </div>
                <span className="rank-num">#{idx + 1}</span>
              </div>
            ))
          ) : (
            <div className="tree-loading">Loading leaderboard...</div>
          )}
        </div>

        <button
          className="btn-boost-heap"
          onClick={handleSimulateKarmaBoost}
          disabled={boostingUser !== null}
        >
          <Zap size={14} />
          <span>{boostingUser ? 'Sifting Up...' : 'Test Heap siftUp (Post #102)'}</span>
        </button>
      </div>

      <div className="sidebar-footer-links">
        <div>N-ary Tree · Max Heap · Hash Table · Priority Queue</div>
        <div>Reddit DSA Clone · C++ Backend</div>
      </div>
    </aside>
  );
}
