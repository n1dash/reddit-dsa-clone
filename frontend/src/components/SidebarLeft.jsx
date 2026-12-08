import React, { useState } from 'react';
import { ChevronRight, ChevronDown, Plus, Home, Trash2 } from 'lucide-react';

// Recursive Tree Node Item for N-ary Tree rendering
function SubredditTreeNode({
  node,
  activeSubreddit,
  onSelectSubreddit,
  onDeleteSubreddit,
  depth = 0
}) {
  const [isExpanded, setIsExpanded] = useState(true);
  const hasChildren = node.children && node.children.length > 0;
  const isSelected = activeSubreddit === node.name;

  return (
    <div className="tree-node-wrapper">
      <div
        className={`tree-node-row ${isSelected ? 'active' : ''}`}
        style={{ paddingLeft: `${10 + depth * 14}px` }}
        onClick={() => onSelectSubreddit(node.name)}
      >
        {hasChildren ? (
          <button
            className="tree-toggle-btn"
            onClick={(e) => {
              e.stopPropagation();
              setIsExpanded(!isExpanded);
            }}
            aria-label={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? <ChevronDown size={14} /> : <ChevronRight size={14} />}
          </button>
        ) : (
          <span className="tree-leaf-bullet">•</span>
        )}

        <span className="node-icon">{node.icon || '💬'}</span>

        <div className="node-info">
          <span className="node-name">r/{node.name}</span>
          {depth > 0 && (
            <span className="node-members">
              {node.members > 1000000
                ? `${(node.members / 1000000).toFixed(1)}M`
                : `${Math.round(node.members / 1000)}k`}
            </span>
          )}
        </div>

        {node.name !== 'all' && onDeleteSubreddit && (
          <button
            className="btn-delete-node"
            title={`Delete r/${node.name}`}
            onClick={(e) => {
              e.stopPropagation();
              onDeleteSubreddit(node.name);
            }}
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>

      {hasChildren && isExpanded && (
        <div className="tree-children-container">
          {node.children.map((child) => (
            <SubredditTreeNode
              key={child.name}
              node={child}
              activeSubreddit={activeSubreddit}
              onSelectSubreddit={onSelectSubreddit}
              onDeleteSubreddit={onDeleteSubreddit}
              depth={depth + 1}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export default function SidebarLeft({
  treeData,
  activeSubreddit,
  onSelectSubreddit,
  onOpenCreateSubreddit,
  onDeleteSubreddit,
  treeStats
}) {
  return (
    <aside className="reddit-sidebar-left">
      <div className="sidebar-section">
        <button
          className={`menu-item ${activeSubreddit === 'all' ? 'active' : ''}`}
          onClick={() => onSelectSubreddit('all')}
        >
          <Home size={18} />
          <span>Home</span>
        </button>
      </div>

      <div className="sidebar-section">
        <div className="sidebar-header-row">
          <div className="section-title">Communities</div>
          <button
            className="btn-add-community"
            onClick={onOpenCreateSubreddit}
            title="Add a new Subreddit Node to the N-ary Tree"
          >
            <Plus size={15} />
          </button>
        </div>

        <div className="tree-view-wrapper">
          {treeData ? (
            <SubredditTreeNode
              node={treeData}
              activeSubreddit={activeSubreddit}
              onSelectSubreddit={onSelectSubreddit}
              onDeleteSubreddit={onDeleteSubreddit}
              depth={0}
            />
          ) : (
            <div className="tree-loading">Loading communities...</div>
          )}
        </div>

        <div className="sidebar-tree-meta">
          N-ary Tree: {treeStats?.totalNodes || 13} nodes · depth {treeStats?.treeHeight || 4}
        </div>
      </div>
    </aside>
  );
}
