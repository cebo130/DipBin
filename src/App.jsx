import React, { useState, useEffect } from 'react';

// Icon components (keep all your existing SVG components as they are)
const HardDrive = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M22 12H2M22 12l-2-9H4l-2 9M22 12v7a2 2 0 01-2 2H4a2 2 0 01-2-2v-7"/>
  </svg>
);

const Trash2 = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M3 6h18M8 6V4a2 2 0 012-2h4a2 2 0 012 2v2m3 0v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6h14z"/>
  </svg>
);

const FolderOpen = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
  </svg>
);

const Search = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <circle cx="11" cy="11" r="8"/><path d="M21 21l-4.35-4.35"/>
  </svg>
);

const RefreshCw = ({ size = 24, color = "currentColor", className = "" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" className={className}>
    <path d="M21 2v6h-6M3 12a9 9 0 0115-6.7L21 8M3 22v-6h6M21 12a9 9 0 01-15 6.7L3 16"/>
  </svg>
);

const AlertTriangle = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </svg>
);

const CheckCircle = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M22 11.08V12a10 10 0 11-5.93-9.14"/>
    <polyline points="22 4 12 14.01 9 11.01"/>
  </svg>
);

const XCircle = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <circle cx="12" cy="12" r="10"/>
    <line x1="15" y1="9" x2="9" y2="15"/>
    <line x1="9" y1="9" x2="15" y2="15"/>
  </svg>
);

const ChevronRight = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <polyline points="9 18 15 12 9 6"/>
  </svg>
);

const ChevronDown = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <polyline points="6 9 12 15 18 9"/>
  </svg>
);

const File = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M13 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V9z"/>
    <polyline points="13 2 13 9 20 9"/>
  </svg>
);

const Folder = ({ size = 24, color = "currentColor" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2">
    <path d="M22 19a2 2 0 01-2 2H4a2 2 0 01-2-2V5a2 2 0 012-2h5l2 3h9a2 2 0 012 2z"/>
  </svg>
);

const formatBytes = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i];
};

const FileTreeItem = ({ item, level = 0, onSelect, selected, onToggleClean, cleanList }) => {
  const [expanded, setExpanded] = useState(level === 0);
  const isDirectory = item.type === 'directory' || item.children;
  const hasChildren = item.children && item.children.length > 0;
  const isSelected = selected?.path === item.path;
  const isMarkedForClean = cleanList.has(item.path);

  return (
    <div style={{ marginLeft: level * 20 + 'px' }}>
      <div
        onClick={() => onSelect(item)}
        style={{
          padding: '8px 12px',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          backgroundColor: isSelected ? 'rgba(59, 130, 246, 0.1)' : 'transparent',
          borderRadius: '6px',
          marginBottom: '2px',
          transition: 'all 0.2s',
          border: isMarkedForClean ? '1px solid rgba(239, 68, 68, 0.5)' : '1px solid transparent'
        }}
        onMouseEnter={(e) => !isSelected && (e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.03)')}
        onMouseLeave={(e) => !isSelected && (e.currentTarget.style.backgroundColor = 'transparent')}
      >
        {hasChildren && (
          <span onClick={(e) => { e.stopPropagation(); setExpanded(!expanded); }} style={{ display: 'flex' }}>
            {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          </span>
        )}
        {!hasChildren && <span style={{ width: '16px' }} />}
        
        {isDirectory ? <Folder size={16} color="#3b82f6" /> : <File size={16} color="#8b5cf6" />}
        
        <span style={{ flex: 1, fontSize: '14px' }}>{item.name}</span>
        
        <span style={{ fontSize: '12px', color: '#9ca3af', fontFamily: 'monospace' }}>
          {formatBytes(item.size)}
        </span>
        
        {item.cleanable && (
          <button
            onClick={(e) => { e.stopPropagation(); onToggleClean(item); }}
            style={{
              padding: '4px 8px',
              fontSize: '11px',
              backgroundColor: isMarkedForClean ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)',
              color: isMarkedForClean ? '#ef4444' : '#3b82f6',
              border: 'none',
              borderRadius: '4px',
              cursor: 'pointer',
              fontWeight: '500'
            }}
          >
            {isMarkedForClean ? 'Remove' : 'Clean'}
          </button>
        )}
      </div>
      
      {expanded && hasChildren && item.children.map((child, idx) => (
        <FileTreeItem
          key={idx}
          item={child}
          level={level + 1}
          onSelect={onSelect}
          selected={selected}
          onToggleClean={onToggleClean}
          cleanList={cleanList}
        />
      ))}
    </div>
  );
};

export default function DipBin() {
  const [scanning, setScanning] = useState(false);
  const [data, setData] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [cleanList, setCleanList] = useState(new Set());
  const [view, setView] = useState('tree');
  const [searchTerm, setSearchTerm] = useState('');
  const [notification, setNotification] = useState(null);

  useEffect(() => {
    handleScan();
  }, []);

  const handleScan = async () => {
    setScanning(true);
    
    try {
      // Use the home directory as default scan path
      const scanPath = '/Users';
      const result = await window.electron.scanDisk(scanPath);
      setData(result);
      setSelectedItem(result.children?.[0]);
      showNotification('Scan complete!', 'success');
    } catch (error) {
      console.error('Scan error:', error);
      showNotification('Scan failed: ' + error.message, 'error');
    } finally {
      setScanning(false);
    }
  };

  const handleToggleClean = (item) => {
    const newCleanList = new Set(cleanList);
    if (newCleanList.has(item.path)) {
      newCleanList.delete(item.path);
    } else {
      newCleanList.add(item.path);
    }
    setCleanList(newCleanList);
  };

  const handleCleanSelected = async () => {
    if (cleanList.size === 0) {
      showNotification('No items selected for cleaning', 'warning');
      return;
    }
    
    const totalSize = Array.from(cleanList).reduce((sum, path) => {
      const item = findItemByPath(data, path);
      return sum + (item?.size || 0);
    }, 0);

    if (window.confirm(`Are you sure you want to delete ${cleanList.size} items (${formatBytes(totalSize)})? This action cannot be undone.`)) {
      setScanning(true);
      
      try {
        const results = await window.electron.deleteFiles(Array.from(cleanList));
        
        // Check if all deletions were successful
        const failedDeletions = results.filter(result => !result.success);
        
        if (failedDeletions.length > 0) {
          showNotification(`Some items could not be deleted (${failedDeletions.length} failed)`, 'error');
        } else {
          showNotification(`Successfully freed ${formatBytes(totalSize)}!`, 'success');
        }
        
        setCleanList(new Set());
        // Rescan to get updated file sizes
        await handleScan();
      } catch (error) {
        console.error('Delete error:', error);
        showNotification('Error deleting files: ' + error.message, 'error');
      } finally {
        setScanning(false);
      }
    }
  };

  const findItemByPath = (node, path) => {
    if (!node) return null;
    if (node.path === path) return node;
    if (node.children) {
      for (const child of node.children) {
        const found = findItemByPath(child, path);
        if (found) return found;
      }
    }
    return null;
  };

  const showNotification = (message, type) => {
    setNotification({ message, type });
    setTimeout(() => setNotification(null), 3000);
  };

  const getCleanableItems = (node, items = []) => {
    if (!node) return items;
    if (node.cleanable) items.push(node);
    if (node.children) {
      node.children.forEach(child => getCleanableItems(child, items));
    }
    return items;
  };

  const cleanableItems = data ? getCleanableItems(data) : [];
  const totalCleanableSize = cleanableItems.reduce((sum, item) => sum + item.size, 0);

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      background: 'linear-gradient(135deg, #1e1b4b 0%, #312e81 50%, #1e3a8a 100%)',
      color: '#fff',
      fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column'
    }}>
      {/* Header */}
      <div style={{
        padding: '20px 30px',
        background: 'rgba(255, 255, 255, 0.05)',
        backdropFilter: 'blur(10px)',
        borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <HardDrive size={32} color="#3b82f6" />
          <div>
            <h1 style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>DipBin</h1>
            <p style={{ margin: 0, fontSize: '12px', color: '#9ca3af' }}>
              Intelligent Storage Management
            </p>
          </div>
        </div>
        
        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            onClick={handleScan}
            disabled={scanning}
            style={{
              padding: '10px 20px',
              background: 'rgba(59, 130, 246, 0.2)',
              border: '1px solid rgba(59, 130, 246, 0.5)',
              borderRadius: '8px',
              color: '#fff',
              cursor: scanning ? 'not-allowed' : 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
              fontWeight: '500',
              opacity: scanning ? 0.5 : 1
            }}
          >
            <RefreshCw size={16} className={scanning ? 'spinning' : ''} />
            {scanning ? 'Scanning...' : 'Rescan'}
          </button>
          
          <button
            onClick={() => setView(view === 'tree' ? 'clean' : 'tree')}
            style={{
              padding: '10px 20px',
              background: 'rgba(139, 92, 246, 0.2)',
              border: '1px solid rgba(139, 92, 246, 0.5)',
              borderRadius: '8px',
              color: '#fff',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              fontSize: '14px',
              fontWeight: '500'
            }}
          >
            {view === 'tree' ? <Trash2 size={16} /> : <FolderOpen size={16} />}
            {view === 'tree' ? 'Clean View' : 'Tree View'}
          </button>
<button
  onClick={async () => {
    try {
      const selectedDir = await window.electron.selectDirectory();
      if (selectedDir) {
        setScanning(true);
        const result = await window.electron.scanDisk(selectedDir);
        setData(result);
        setSelectedItem(result.children?.[0]);
        showNotification(`Scanning: ${selectedDir}`, 'success');
      }
    } catch (error) {
      showNotification('Failed to select directory', 'error');
    } finally {
      setScanning(false);
    }
  }}
  style={{
    padding: '10px 20px',
    background: 'rgba(34, 197, 94, 0.2)',
    border: '1px solid rgba(34, 197, 94, 0.5)',
    borderRadius: '8px',
    color: '#fff',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    fontWeight: '500'
  }}
>
  <Folder size={16} />
  Select Folder
</button>
        </div>
      </div>

      {/* Stats Bar */}
      {data && (
        <div style={{
          padding: '15px 30px',
          background: 'rgba(255, 255, 255, 0.03)',
          borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          gap: '30px'
        }}>
          <div>
            <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '4px' }}>Total Size</div>
            <div style={{ fontSize: '18px', fontWeight: '600' }}>{formatBytes(data.size)}</div>
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '4px' }}>Cleanable</div>
            <div style={{ fontSize: '18px', fontWeight: '600', color: '#3b82f6' }}>
              {formatBytes(totalCleanableSize)}
            </div>
          </div>
          <div>
            <div style={{ fontSize: '12px', color: '#9ca3af', marginBottom: '4px' }}>Selected</div>
            <div style={{ fontSize: '18px', fontWeight: '600', color: '#ef4444' }}>
              {cleanList.size} items
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Left Panel */}
        <div style={{
          width: '50%',
          borderRight: '1px solid rgba(255, 255, 255, 0.1)',
          display: 'flex',
          flexDirection: 'column'
        }}>
          <div style={{
            padding: '15px 20px',
            background: 'rgba(255, 255, 255, 0.03)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 12px',
              background: 'rgba(255, 255, 255, 0.05)',
              borderRadius: '8px'
            }}>
              <Search size={16} color="#9ca3af" />
              <input
                type="text"
                placeholder="Search files..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{
                  flex: 1,
                  background: 'transparent',
                  border: 'none',
                  outline: 'none',
                  color: '#fff',
                  fontSize: '14px'
                }}
              />
            </div>
          </div>
          
          <div style={{ flex: 1, overflow: 'auto', padding: '10px' }}>
            {scanning ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <RefreshCw size={32} className="spinning" style={{ margin: '0 auto 16px' }} />
                <p style={{ color: '#9ca3af' }}>Analyzing disk usage...</p>
              </div>
            ) : view === 'tree' && data ? (
              data.children && data.children.length > 0 ? (
                data.children.map((item, idx) => (
                  <FileTreeItem
                    key={idx}
                    item={item}
                    onSelect={setSelectedItem}
                    selected={selectedItem}
                    onToggleClean={handleToggleClean}
                    cleanList={cleanList}
                  />
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>
                  No data available. Try scanning again.
                </div>
              )
            ) : (
              <div>
                <h3 style={{ margin: '0 0 16px 0', fontSize: '16px' }}>Recommended for Cleaning</h3>
                {cleanableItems.length > 0 ? (
                  cleanableItems.map((item, idx) => (
                    <div
                      key={idx}
                      style={{
                        padding: '12px',
                        background: 'rgba(255, 255, 255, 0.05)',
                        borderRadius: '8px',
                        marginBottom: '8px',
                        border: cleanList.has(item.path) ? '1px solid rgba(239, 68, 68, 0.5)' : '1px solid transparent'
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                        <Folder size={16} color="#3b82f6" />
                        <span style={{ flex: 1, fontSize: '14px' }}>{item.name}</span>
                        <span style={{ fontSize: '12px', color: '#9ca3af' }}>{formatBytes(item.size)}</span>
                      </div>
                      <div style={{ fontSize: '12px', color: '#6b7280', marginBottom: '8px' }}>{item.path}</div>
                      <button
                        onClick={() => handleToggleClean(item)}
                        style={{
                          padding: '6px 12px',
                          fontSize: '12px',
                          background: cleanList.has(item.path) ? 'rgba(239, 68, 68, 0.2)' : 'rgba(59, 130, 246, 0.2)',
                          color: cleanList.has(item.path) ? '#ef4444' : '#3b82f6',
                          border: 'none',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          fontWeight: '500'
                        }}
                      >
                        {cleanList.has(item.path) ? 'Remove from list' : 'Add to clean list'}
                      </button>
                    </div>
                  ))
                ) : (
                  <div style={{ textAlign: 'center', padding: '20px', color: '#9ca3af' }}>
                    No cleanable items found
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Right Panel */}
        <div style={{ width: '50%', display: 'flex', flexDirection: 'column' }}>
          <div style={{
            padding: '20px',
            background: 'rgba(255, 255, 255, 0.03)',
            borderBottom: '1px solid rgba(255, 255, 255, 0.1)'
          }}>
            <h3 style={{ margin: '0 0 8px 0', fontSize: '18px' }}>Details</h3>
            {selectedItem && (
              <p style={{ margin: 0, fontSize: '12px', color: '#9ca3af', fontFamily: 'monospace' }}>
                {selectedItem.path}
              </p>
            )}
          </div>
          
          <div style={{ flex: 1, padding: '20px', overflow: 'auto' }}>
            {selectedItem ? (
              <>
                <div style={{
                  padding: '20px',
                  background: 'rgba(255, 255, 255, 0.05)',
                  borderRadius: '12px',
                  marginBottom: '20px'
                }}>
                  <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Size</div>
                  <div style={{ fontSize: '32px', fontWeight: '700', marginBottom: '16px' }}>
                    {formatBytes(selectedItem.size)}
                  </div>
                  
                  <div style={{ fontSize: '14px', color: '#9ca3af', marginBottom: '8px' }}>Type</div>
                  <div style={{ fontSize: '16px', marginBottom: '16px', textTransform: 'capitalize' }}>
                    {selectedItem.type || 'Directory'}
                  </div>
                  
                  {selectedItem.cleanable && (
                    <div style={{
                      padding: '12px',
                      background: 'rgba(59, 130, 246, 0.1)',
                      borderRadius: '8px',
                      border: '1px solid rgba(59, 130, 246, 0.3)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      marginTop: '16px'
                    }}>
                      <AlertTriangle size={16} color="#3b82f6" />
                      <span style={{ fontSize: '13px' }}>Safe to clean</span>
                    </div>
                  )}
                </div>

                {selectedItem.children && selectedItem.children.length > 0 && (
                  <div>
                    <h4 style={{ margin: '0 0 12px 0', fontSize: '16px' }}>Contents</h4>
                    {selectedItem.children.map((child, idx) => (
                      <div
                        key={idx}
                        onClick={() => setSelectedItem(child)}
                        style={{
                          padding: '10px',
                          background: 'rgba(255, 255, 255, 0.03)',
                          borderRadius: '6px',
                          marginBottom: '6px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '8px'
                        }}
                      >
                        {child.type === 'directory' || child.children ? 
                          <Folder size={14} color="#3b82f6" /> : 
                          <File size={14} color="#8b5cf6" />
                        }
                        <span style={{ flex: 1, fontSize: '13px' }}>{child.name}</span>
                        <span style={{ fontSize: '11px', color: '#9ca3af' }}>{formatBytes(child.size)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '40px', color: '#9ca3af' }}>
                Select an item to view details
              </div>
            )}
          </div>
          
          {cleanList.size > 0 && (
            <div style={{
              padding: '20px',
              background: 'rgba(239, 68, 68, 0.1)',
              borderTop: '1px solid rgba(239, 68, 68, 0.3)'
            }}>
              <button
                onClick={handleCleanSelected}
                style={{
                  width: '100%',
                  padding: '14px',
                  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                  border: 'none',
                  borderRadius: '8px',
                  color: '#fff',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px'
                }}
              >
                <Trash2 size={18} />
                Clean Selected ({cleanList.size} items)
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Notification */}
      {notification && (
        <div style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          padding: '16px 20px',
          background: notification.type === 'success' ? 'rgba(34, 197, 94, 0.2)' : 
                      notification.type === 'warning' ? 'rgba(251, 146, 60, 0.2)' : 'rgba(239, 68, 68, 0.2)',
          border: `1px solid ${notification.type === 'success' ? 'rgba(34, 197, 94, 0.5)' : 
                                notification.type === 'warning' ? 'rgba(251, 146, 60, 0.5)' : 'rgba(239, 68, 68, 0.5)'}`,
          borderRadius: '12px',
          backdropFilter: 'blur(10px)',
          display: 'flex',
          alignItems: 'center',
          gap: '12px',
          zIndex: 1000,
          animation: 'slideIn 0.3s ease'
        }}>
          {notification.type === 'success' ? <CheckCircle size={20} color="#22c55e" /> : 
           notification.type === 'warning' ? <AlertTriangle size={20} color="#fb923c" /> : 
           <XCircle size={20} color="#ef4444" />}
          <span>{notification.message}</span>
        </div>
      )}

      <style>{`
        @keyframes spinning {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .spinning {
          animation: spinning 1s linear infinite;
        }
        @keyframes slideIn {
          from {
            transform: translateX(400px);
            opacity: 0;
          }
          to {
            transform: translateX(0);
            opacity: 1;
          }
        }
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        ::-webkit-scrollbar-track {
          background: rgba(255, 255, 255, 0.05);
        }
        ::-webkit-scrollbar-thumb {
          background: rgba(255, 255, 255, 0.2);
          border-radius: 4px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: rgba(255, 255, 255, 0.3);
        }
      `}</style>
    </div>
  );
}