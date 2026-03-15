const { app, BrowserWindow, ipcMain, dialog } = require('electron');
const path = require('path');
const { exec } = require('child_process');
const util = require('util');
const fs = require('fs').promises;
const os = require('os');
const execPromise = util.promisify(exec);

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1200,
    minHeight: 700,
    title: 'DipBin - Storage Analyzer',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    },
    backgroundColor: '#1e1b4b',
    titleBarStyle: 'hiddenInset',
    trafficLightPosition: { x: 10, y: 10 }
  });

  mainWindow.loadFile(path.join(__dirname, 'dist', 'index.html'));

  if (process.env.NODE_ENV === 'development') {
    mainWindow.webContents.openDevTools();
  }
}

// Enhanced scanning that tries multiple approaches
async function scanUserDirectories() {
  const username = os.userInfo().username;
  const userHome = os.homedir();
  
  // Primary targets - these should be accessible
  const primaryTargets = [
    `${userHome}/Library/Caches`,
    `${userHome}/Library/Logs`,
    `${userHome}/Downloads`,
    `${userHome}/.npm`,
    `${userHome}/.docker`,
    '/private/var/folders', // macOS temp files
    '/private/tmp',
    `${userHome}/Library/Containers`, // App containers
  ];

  // Secondary targets - might need special handling
  const secondaryTargets = [
    `${userHome}/Library/Application Support/Google/Chrome`,
    `${userHome}/Library/Application Support/Firefox`,
    `${userHome}/Library/Developer/Xcode`,
    `${userHome}/Library/Safari`,
    `${userHome}/.vscode/extensions`,
    `${userHome}/.gradle/caches`,
    `${userHome}/.m2/repository`, // Maven cache
  ];

  const rootNode = {
    name: 'Cleanable Locations',
    path: '/',
    size: 0,
    type: 'directory',
    children: [],
    cleanable: false
  };

  console.log('Scanning primary targets...');
  for (const targetPath of primaryTargets) {
    try {
      const childData = await scanDirectoryWithRetry(targetPath, 3);
      if (childData && childData.size > 0) {
        rootNode.children.push(childData);
        rootNode.size += childData.size;
        console.log(`✓ Scanned: ${targetPath} (${formatBytes(childData.size)})`);
      }
    } catch (error) {
      console.log(`✗ Skipped: ${targetPath} - ${error.message}`);
    }
  }

  console.log('Scanning secondary targets...');
  for (const targetPath of secondaryTargets) {
    try {
      const childData = await scanDirectoryWithRetry(targetPath, 2);
      if (childData && childData.size > 0) {
        rootNode.children.push(childData);
        rootNode.size += childData.size;
        console.log(`✓ Scanned: ${targetPath} (${formatBytes(childData.size)})`);
      }
    } catch (error) {
      // Silently skip secondary targets
    }
  }

  // Try to find browser caches with pattern matching
  await findBrowserCaches(userHome, rootNode);

  // Sort by size (largest first)
  rootNode.children.sort((a, b) => (b.size || 0) - (a.size || 0));
  
  console.log(`Scan completed: ${rootNode.children.length} locations, ${formatBytes(rootNode.size)} total`);
  return rootNode;
}

// Scan with retry logic
async function scanDirectoryWithRetry(dirPath, maxDepth, retries = 2) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await scanDirectory(dirPath, maxDepth);
    } catch (error) {
      if (attempt === retries) {
        throw error;
      }
      await new Promise(resolve => setTimeout(resolve, 100));
    }
  }
}

// Find browser caches using pattern matching
async function findBrowserCaches(userHome, rootNode) {
  const browserPatterns = [
    `${userHome}/Library/Caches/Google/Chrome/*`,
    `${userHome}/Library/Caches/com.google.Chrome*`,
    `${userHome}/Library/Caches/Firefox/*`,
    `${userHome}/Library/Caches/org.mozilla.firefox*`,
    `${userHome}/Library/Caches/Safari/*`,
    `${userHome}/Library/Caches/com.apple.Safari*`,
  ];

  for (const pattern of browserPatterns) {
    const baseDir = pattern.split('*')[0];
    try {
      await fs.access(baseDir);
      const entries = await fs.readdir(baseDir);
      
      for (const entry of entries) {
        const fullPath = path.join(baseDir, entry);
        if (await isDirectory(fullPath)) {
          const cacheData = await scanDirectory(fullPath, 2);
          if (cacheData && cacheData.size > 0) {
            rootNode.children.push(cacheData);
            rootNode.size += cacheData.size;
            console.log(`✓ Found browser cache: ${fullPath}`);
          }
        }
      }
    } catch (error) {
      // Skip inaccessible browser cache directories
    }
  }
}

// Check if path is a directory
async function isDirectory(path) {
  try {
    const stats = await fs.stat(path);
    return stats.isDirectory();
  } catch (error) {
    return false;
  }
}

// Enhanced directory scanning
async function scanDirectory(dirPath, maxDepth, currentDepth = 0) {
  try {
    const stats = await fs.stat(dirPath);
    const name = path.basename(dirPath);
    
    // If we've reached max depth or it's a very deep system directory, do quick scan
    if (currentDepth >= maxDepth) {
      const size = await getQuickDirectorySize(dirPath);
      return {
        name,
        path: dirPath,
        size,
        type: 'directory',
        children: [],
        cleanable: isCleanableDirectory(name, dirPath)
      };
    }

    let entries;
    try {
      entries = await fs.readdir(dirPath);
    } catch (error) {
      // Cannot read directory, do quick size check
      const size = await getQuickDirectorySize(dirPath);
      return {
        name,
        path: dirPath,
        size,
        type: 'directory',
        children: [],
        cleanable: isCleanableDirectory(name, dirPath)
      };
    }

    const children = [];
    let totalSize = 0;

    // Process entries with better filtering
    const entriesToProcess = entries
      .filter(entry => !shouldSkipEntry(entry, currentDepth))
      .slice(0, 100); // Reasonable limit
    
    for (const entry of entriesToProcess) {
      const fullPath = path.join(dirPath, entry);
      
      try {
        let childData;
        const childStats = await fs.stat(fullPath);
        
        if (childStats.isDirectory()) {
          childData = await scanDirectory(fullPath, maxDepth, currentDepth + 1);
        } else {
          childData = {
            name: entry,
            path: fullPath,
            size: childStats.size,
            type: 'file',
            cleanable: isCleanableFile(entry, fullPath)
          };
        }
        
        if (childData && (childData.size > 0 || childData.children?.length > 0)) {
          children.push(childData);
          totalSize += childData.size || 0;
        }
      } catch (err) {
        // Skip inaccessible items
      }
    }

    // Sort children by size
    children.sort((a, b) => (b.size || 0) - (a.size || 0));

    return {
      name,
      path: dirPath,
      size: totalSize,
      type: 'directory',
      children,
      cleanable: isCleanableDirectory(name, dirPath)
    };
  } catch (error) {
    throw new Error(`Cannot scan ${dirPath}: ${error.message}`);
  }
}

// Should we skip this entry?
function shouldSkipEntry(entry, currentDepth) {
  // Always skip these system files
  const alwaysSkip = ['.DS_Store', '.localized', '.Spotlight-V100', '.fseventsd'];
  if (alwaysSkip.includes(entry)) return true;

  // Skip hidden files at top level
  if (currentDepth === 0 && entry.startsWith('.')) {
    const allowedHidden = ['.npm', '.docker', '.vscode', '.gradle', '.m2'];
    if (!allowedHidden.some(allowed => entry.startsWith(allowed))) {
      return true;
    }
  }

  return false;
}

// Quick directory size estimation
async function getQuickDirectorySize(dirPath, fileLimit = 1000) {
  let totalSize = 0;
  let fileCount = 0;
  
  async function quickScan(path) {
    if (fileCount >= fileLimit) return;
    
    try {
      const entries = await fs.readdir(path);
      for (const entry of entries) {
        if (fileCount >= fileLimit) break;
        
        const fullPath = path.join(path, entry);
        try {
          const stats = await fs.stat(fullPath);
          if (stats.isDirectory()) {
            await quickScan(fullPath);
          } else {
            totalSize += stats.size;
            fileCount++;
          }
        } catch (err) {
          // Skip
        }
      }
    } catch (error) {
      // Cannot read directory
    }
  }
  
  await quickScan(dirPath);
  return totalSize;
}

// Enhanced cleanable directory detection
function isCleanableDirectory(name, fullPath) {
  const cleanableNames = [
    'cache', 'caches', 'logs', 'log', 'temp', 'tmp', 
    'downloads', 'trash', 'recycle', 'recycler',
    'temporary', 'temporary items', 'volumes',
    'snapshots', 'transcodes', 'thumbnails'
  ];

  const cleanablePathPatterns = [
    /Library\/Caches/,
    /Library\/Logs/,
    /\.Trash/,
    /Downloads/,
    /\.tmp/,
    /tmp$/,
    /\.cache/,
    /\.npm/,
    /\.docker/,
    /DerivedData/,
    /iOS DeviceSupport/,
    /Application Support.*Cache/,
    /Service Worker/,
    /Code Cache/,
    /var\/folders/, // macOS temp
    /private\/tmp/,
    /Containers\/.*\/Data\/Library\/Caches/,
    /\.vscode\/extensions/,
    /\.gradle\/caches/,
    /\.m2\/repository/
  ];

  const nameLower = name.toLowerCase();
  const fullPathLower = fullPath.toLowerCase();

  // Check name patterns
  if (cleanableNames.some(pattern => nameLower.includes(pattern))) {
    return true;
  }

  // Check path patterns
  if (cleanablePathPatterns.some(pattern => pattern.test(fullPath))) {
    return true;
  }

  // Browser and development caches
  if (fullPath.includes('Chrome') || 
      fullPath.includes('Firefox') ||
      fullPath.includes('Safari') ||
      fullPath.includes('Xcode') ||
      fullPath.includes('vscode') ||
      fullPath.includes('gradle') ||
      fullPath.includes('.m2')) {
    return true;
  }

  return false;
}

function isCleanableFile(name, fullPath) {
  const cleanableExtensions = [
    '.log', '.tmp', '.temp', '.cache', '.dmg', '.pkg', '.zip',
    '.tar', '.gz', '.old', '.bak', '.crash', '.error', '.dump',
    '.stacktrace', '.hprof', '.core', '.pid'
  ];

  const cleanablePatterns = [
    /cache\d*$/i,
    /temp\d*$/i,
    /tmp\d*$/i,
    /log\d*$/i,
    /\.log\..*$/i,
    /^hs_err_pid/,
    /^java_error_in/
  ];

  const nameLower = name.toLowerCase();

  // Check extensions
  if (cleanableExtensions.some(ext => nameLower.endsWith(ext))) {
    return true;
  }

  // Check patterns
  if (cleanablePatterns.some(pattern => pattern.test(nameLower))) {
    return true;
  }

  // Check path
  if (fullPath.includes('/Caches/') || 
      fullPath.includes('/Logs/') ||
      fullPath.includes('/TemporaryItems/') ||
      fullPath.includes('/Temp/') ||
      fullPath.includes('/tmp/') ||
      fullPath.includes('/var/folders/')) {
    return true;
  }

  return false;
}

// Enhanced file deletion
async function deleteFiles(paths) {
  const results = [];
  
  for (const filePath of paths) {
    try {
      const stats = await fs.stat(filePath);
      
      if (stats.isDirectory()) {
        await fs.rm(filePath, { recursive: true, force: true });
        console.log(`🗑️  Deleted directory: ${filePath}`);
      } else {
        await fs.unlink(filePath);
        console.log(`🗑️  Deleted file: ${filePath}`);
      }
      
      results.push({ path: filePath, success: true });
    } catch (error) {
      console.error(`❌ Failed to delete ${filePath}:`, error.message);
      results.push({ 
        path: filePath, 
        success: false, 
        error: error.message 
      });
    }
  }
  
  return results;
}

// Utility function to format bytes
function formatBytes(bytes) {
  if (bytes === 0) return '0 Bytes';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
}

// IPC Handlers
ipcMain.handle('scan-disk', async (event, targetPath) => {
  try {
    console.log('🚀 Starting enhanced disk scan...');
    const result = await scanUserDirectories();
    return result;
  } catch (error) {
    console.error('❌ Scan error:', error);
    throw new Error(`Failed to scan disk: ${error.message}`);
  }
});

ipcMain.handle('delete-files', async (event, paths) => {
  try {
    if (!Array.isArray(paths) || paths.length === 0) {
      throw new Error('No paths provided for deletion');
    }

    console.log(`🗑️  Starting deletion of ${paths.length} items`);
    const result = await deleteFiles(paths);
    
    const successCount = result.filter(r => r.success).length;
    console.log(`✅ Deletion completed: ${successCount}/${paths.length} successful`);
    
    return result;
  } catch (error) {
    console.error('❌ Delete error:', error);
    throw new Error(`Failed to delete files: ${error.message}`);
  }
});

ipcMain.handle('select-directory', async () => {
  const result = await dialog.showOpenDialog(mainWindow, {
    properties: ['openDirectory'],
    title: 'Select directory to scan'
  });
  
  if (!result.canceled && result.filePaths.length > 0) {
    return result.filePaths[0];
  }
  
  return null;
});

// App lifecycle
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});