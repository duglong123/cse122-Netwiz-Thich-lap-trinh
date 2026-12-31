export function formatFileSize(bytes = 0) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exp;
  return `${value >= 10 || exp === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exp]}`;
}

export function normalizeRelativePath(file) {
  const raw = file?.relativePath || file?.webkitRelativePath || file?.path || file?.name || 'file';
  const cleaned = String(raw).replace(/^\.\//, '').replace(/^\/+/, '');
  return cleaned || file?.name || 'file';
}

export function extractFolder(relPath) {
  const idx = relPath.lastIndexOf('/');
  return idx > 0 ? relPath.slice(0, idx) : '';
}

export function getFileKey(file, relPath) {
  return `${relPath}::${file.size}::${file.lastModified}`;
}

export function toFileItem(file) {
  const path = normalizeRelativePath(file);
  const folder = extractFolder(path);
  return {
    id: getFileKey(file, path),
    file,
    name: file.name,
    path,
    folder,
    size: file.size || 0,
    type: file.type || '',
  };
}

export function classifyFileType(item) {
  const type = item.type.toLowerCase();
  const name = item.name.toLowerCase();
  if (type.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/.test(name)) return 'image';
  if (/\.(zip|rar|7z|tar|gz)$/.test(name)) return 'archive';
  if (/\.(js|jsx|ts|tsx|css|html|json|py|c|cpp|cfg|conf|sh|yml|yaml)$/.test(name)) return 'code';
  if (type.startsWith('text/') || /\.(md|txt|pdf|doc|docx|csv)$/.test(name)) return 'document';
  return 'generic';
}

function patterns(accept) {
  if (!accept) return [];
  if (typeof accept === 'string')
    return accept
      .toLowerCase()
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  if (Array.isArray(accept)) return accept.flatMap(patterns);
  if (accept.accept) return patterns(accept.accept);
  return Object.entries(accept).flatMap(patterns);
}

export function processIncomingFiles({
  currentItems = [],
  rawFiles = [],
  accept,
  multiple = true,
  maxSize = Infinity,
  maxFiles = 0,
}) {
  const items = [...currentItems],
    rejections = [];
  const seen = new Set(items.map((item) => getFileKey(item.file, item.path)));
  const rules = patterns(accept);
  const limit = !multiple ? 1 : maxFiles > 0 ? maxFiles : Infinity;
  for (const file of rawFiles) {
    const item = toFileItem(file);
    const matches = rules.some((rule) =>
      rule.startsWith('.')
        ? item.name.toLowerCase().endsWith(rule)
        : rule.endsWith('/*')
          ? item.type.toLowerCase().startsWith(rule.slice(0, -1))
          : item.type.toLowerCase() === rule,
    );
    let message;
    if (rules.length && !matches) message = 'Định dạng không được hỗ trợ';
    else if (item.size > maxSize) message = 'Kích thước vượt quá ' + formatFileSize(maxSize);
    else if (seen.has(item.id)) message = 'Tệp đã có trong danh sách';
    else if (items.length >= limit) message = 'Chỉ được chọn tối đa ' + limit + ' tệp';
    if (message) rejections.push({ file, message });
    else {
      seen.add(item.id);
      items.push(item);
    }
  }
  const stats = {
    fileCount: items.length,
    folderCount: new Set(items.map((item) => item.folder).filter(Boolean)).size,
    totalBytes: items.reduce((sum, item) => sum + item.size, 0),
  };
  return { items, rejections, stats };
}
