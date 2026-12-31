import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useDropzone } from 'react-dropzone';
import {
  AlertCircle,
  File as FileIcon,
  FileArchive,
  FileCode,
  FileImage,
  FileText,
  Folder,
  FolderUp,
  Loader2,
  Trash2,
  Upload,
  UploadCloud,
  X,
} from 'lucide-react';
import { Badge } from '../Badge/Badge';
import { Button } from '../Button/Button';
import styles from './FileDropzone.module.css';

/**
 * Định dạng kích thước tệp từ bytes sang đơn vị dễ đọc.
 */
export function formatFileSize(bytes = 0) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  const units = ['B', 'KB', 'MB', 'GB'];
  const exp = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** exp;
  return `${value >= 10 || exp === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[exp]}`;
}

function normalizeRelativePath(file) {
  const raw = file?.relativePath || file?.webkitRelativePath || file?.path || file?.name || 'file';
  const cleaned = String(raw).replace(/^\.\//, '').replace(/^\/+/, '');
  return cleaned || file?.name || 'file';
}

function extractFolder(relPath) {
  const idx = relPath.lastIndexOf('/');
  return idx > 0 ? relPath.slice(0, idx) : '';
}

function getFileKey(file, relPath) {
  return `${relPath}::${file.size}::${file.lastModified}`;
}

function toFileItem(file) {
  const path = normalizeRelativePath(file);
  const folder = extractFolder(path);
  return {
    id: `${getFileKey(file, path)}::${Math.random().toString(16).slice(2, 7)}`,
    file,
    name: file.name,
    path,
    folder,
    size: file.size || 0,
    type: file.type || '',
  };
}

function pickFileIcon(item) {
  const type = item.type.toLowerCase();
  const name = item.name.toLowerCase();
  if (type.startsWith('image/') || /\.(png|jpe?g|gif|webp|svg)$/.test(name)) return FileImage;
  if (/\.(zip|rar|7z|tar|gz)$/.test(name)) return FileArchive;
  if (/\.(js|jsx|ts|tsx|css|html|json|py|c|cpp|cfg|conf|sh|yml|yaml)$/.test(name)) return FileCode;
  if (type.startsWith('text/') || /\.(md|txt|pdf|doc|docx|csv)$/.test(name)) return FileText;
  return FileIcon;
}

function formatAcceptSummary(accept) {
  if (!accept) return '';
  if (Array.isArray(accept)) {
    return accept.map((g) => g.description || Object.values(g.accept || {}).flat().join(', ')).filter(Boolean).join(' · ');
  }
  return Object.values(accept).flat().join(', ');
}

export const FileDropzone = ({
  files: controlledFiles,
  onFilesChange,
  onUpload,
  accept,
  allowFolders = true,
  multiple = true,
  maxSize,
  maxFiles = 0,
  disabled = false,
  label,
  title = 'Kéo thả thư mục hoặc tệp vào đây',
  description,
  className = '',
}) => {
  const isControlled = controlledFiles !== undefined;
  const [internalItems, setInternalItems] = useState([]);
  const [rejections, setRejections] = useState([]);
  const [uploading, setUploading] = useState(false);

  const items = useMemo(() => {
    if (!isControlled) return internalItems;
    return (controlledFiles || []).map((entry) => {
      if (entry && entry.file instanceof File) return entry;
      return entry instanceof File ? toFileItem(entry) : entry;
    });
  }, [controlledFiles, internalItems, isControlled]);

  const itemsRef = useRef(items);
  itemsRef.current = items;

  const folderInputRef = useRef(null);

  useEffect(() => {
    const el = folderInputRef.current;
    if (!el) return;
    if (allowFolders && multiple) {
      el.setAttribute('webkitdirectory', '');
      el.setAttribute('directory', '');
    } else {
      el.removeAttribute('webkitdirectory');
      el.removeAttribute('directory');
    }
  }, [allowFolders, multiple]);

  const commitItems = useCallback(
    (nextItems) => {
      if (!isControlled) {
        setInternalItems(nextItems);
      }
      if (onFilesChange) {
        onFilesChange(nextItems);
      }
    },
    [isControlled, onFilesChange],
  );

  const getErrorMessage = useCallback(
    (error) => {
      switch (error.code) {
        case 'file-invalid-type':
          return 'Định dạng tệp không được hỗ trợ.';
        case 'file-too-large':
          return `Tệp vượt quá dung lượng tối đa (${formatFileSize(maxSize)}).`;
        case 'file-too-small':
          return 'Tệp nhỏ hơn dung lượng tối thiểu cho phép.';
        case 'too-many-files':
          return maxFiles > 0 ? `Vượt quá giới hạn tối đa ${maxFiles} tệp.` : 'Quá nhiều tệp được chọn.';
        default:
          return error.message || 'Không thể nhận tệp này.';
      }
    },
    [maxFiles, maxSize],
  );

  const handleDrop = useCallback(
    (acceptedFiles, fileRejections) => {
      const nextRejections = fileRejections.map((rej) => ({
        id: `${rej.file?.name || 'file'}-${Math.random().toString(16).slice(2, 7)}`,
        name: normalizeRelativePath(rej.file),
        reasons: rej.errors.map((e) => e.message),
      }));

      if (acceptedFiles.length > 0) {
        const incoming = acceptedFiles.map(toFileItem);
        if (!multiple) {
          commitItems([incoming[0]]);
        } else {
          const current = itemsRef.current;
          const seen = new Set(current.map((it) => getFileKey(it.file, it.path)));
          const uniqueIncoming = incoming.filter((it) => {
            const key = getFileKey(it.file, it.path);
            if (seen.has(key)) return false;
            seen.add(key);
            return true;
          });

          let acceptedSlice = uniqueIncoming;
          if (maxFiles > 0) {
            const remaining = Math.max(0, maxFiles - current.length);
            if (uniqueIncoming.length > remaining) {
              acceptedSlice = uniqueIncoming.slice(0, remaining);
              const overflow = uniqueIncoming.slice(remaining);
              overflow.forEach((ov) => {
                nextRejections.push({
                  id: `${ov.id}-limit`,
                  name: ov.path,
                  reasons: [`Vượt quá giới hạn tối đa ${maxFiles} tệp trong danh sách.`],
                });
              });
            }
          }

          if (acceptedSlice.length > 0) {
            commitItems([...current, ...acceptedSlice]);
          }
        }
      }

      if (nextRejections.length > 0) {
        setRejections(nextRejections);
      } else if (acceptedFiles.length > 0) {
        setRejections([]);
      }
    },
    [commitItems, maxFiles, multiple],
  );

  const {
    getRootProps,
    getInputProps,
    open,
    isDragActive,
    isDragAccept,
    isDragReject,
    isProcessing,
  } = useDropzone({
    accept,
    multiple,
    maxSize: maxSize > 0 ? maxSize : undefined,
    maxFiles: multiple && maxFiles > 0 ? maxFiles : 0,
    disabled,
    useFsAccessApi: false,
    getErrorMessage,
    onDrop: handleDrop,
  });

  const { onChange: dzInputOnChange, ...fileInputProps } = getInputProps();

  const removeItem = (id) => {
    commitItems(items.filter((it) => it.id !== id));
  };

  const clearAll = () => {
    commitItems([]);
    setRejections([]);
  };

  const handleUploadClick = async () => {
    if (!onUpload || items.length === 0 || uploading || disabled) return;
    setUploading(true);
    try {
      await onUpload(items);
    } finally {
      setUploading(false);
    }
  };

  const stats = useMemo(() => {
    const folders = new Set();
    let totalBytes = 0;
    items.forEach((it) => {
      totalBytes += it.size || 0;
      if (it.folder) folders.add(it.folder);
    });
    return {
      fileCount: items.length,
      folderCount: folders.size,
      totalBytes,
    };
  }, [items]);

  const acceptSummary = formatAcceptSummary(accept);
  const resolvedDesc =
    description ||
    (allowFolders && multiple
      ? 'Hỗ trợ kéo thả cả thư mục (giữ cấu trúc đường dẫn), chọn nhiều tệp hoặc dán ảnh (Ctrl+V).'
      : multiple
        ? 'Hỗ trợ kéo thả nhiều tệp, bấm nút để chọn từ máy hoặc dán ảnh (Ctrl+V).'
        : 'Kéo thả 1 tệp vào khung hoặc bấm để chọn từ máy.');

  const zoneClasses = [
    styles.dropzone,
    isDragActive ? styles.dropzoneActive : '',
    isDragAccept ? styles.dropzoneAccept : '',
    isDragReject ? styles.dropzoneReject : '',
    disabled ? styles.dropzoneDisabled : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={`${styles.root} ${className}`.trim()}>
      {label && <div className={styles.fieldLabel}>{label}</div>}

      <div {...getRootProps({ className: zoneClasses })}>
        <input {...fileInputProps} onChange={dzInputOnChange} />
        <input
          ref={folderInputRef}
          type="file"
          multiple
          disabled={disabled}
          tabIndex={-1}
          aria-label="Chọn thư mục tải lên"
          className={styles.hiddenInput}
          onClick={(e) => {
            e.stopPropagation();
            e.currentTarget.value = '';
          }}
          onChange={(e) => {
            if (dzInputOnChange) dzInputOnChange(e);
          }}
        />

        <div className={styles.iconWrap} aria-hidden="true">
          {isProcessing ? (
            <Loader2 size={24} className={styles.spinIcon} />
          ) : isDragActive ? (
            <FolderUp size={24} />
          ) : (
            <UploadCloud size={24} />
          )}
        </div>

        <div className={styles.copy}>
          <div className={styles.title}>
            {isDragReject
              ? 'Có tệp không hợp lệ với bộ lọc hiện tại'
              : isDragActive
                ? 'Thả để thêm vào danh sách tải lên'
                : title}
          </div>
          <p className={styles.desc}>{resolvedDesc}</p>
        </div>

        <div className={styles.actions}>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled || isProcessing}
            leftIcon={<Upload size={14} />}
            onClick={(e) => {
              e.stopPropagation();
              open();
            }}
          >
            Chọn tệp
          </Button>
          {allowFolders && multiple && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled || isProcessing}
              leftIcon={<FolderUp size={14} />}
              onClick={(e) => {
                e.stopPropagation();
                folderInputRef.current?.click();
              }}
            >
              Chọn thư mục
            </Button>
          )}
        </div>

        <div className={`mono ${styles.hints}`}>
          <span>{acceptSummary ? `Định dạng: ${acceptSummary}` : 'Mọi định dạng tệp'}</span>
          {maxSize > 0 && <span>· Tối đa {formatFileSize(maxSize)}/tệp</span>}
          {maxFiles > 0 && multiple && <span>· Tối đa {maxFiles} tệp</span>}
        </div>
      </div>

      {rejections.length > 0 && (
        <div className={styles.errorBox} role="alert">
          <div className={styles.errorHead}>
            <span className={styles.errorTitle}>
              <AlertCircle size={15} />
              <span>Không thể thêm {rejections.length} mục</span>
            </span>
            <button
              type="button"
              className={styles.closeBtn}
              aria-label="Đóng thông báo lỗi"
              onClick={() => setRejections([])}
            >
              <X size={14} />
            </button>
          </div>
          <ul className={styles.errorList}>
            {rejections.map((rej) => (
              <li key={rej.id} className={styles.errorItem}>
                <code className="mono">{rej.name}</code>: {rej.reasons.join(' ')}
              </li>
            ))}
          </ul>
        </div>
      )}

      {items.length > 0 && (
        <div className={styles.listWrap}>
          <div className={styles.listHeader}>
            <div className={styles.summaryBadges}>
              <Badge tone="blue">{stats.fileCount} tệp</Badge>
              {stats.folderCount > 0 && (
                <Badge tone="yellow" icon={<Folder size={12} />}>
                  {stats.folderCount} thư mục
                </Badge>
              )}
              <span className={`mono ${styles.totalSize}`}>{formatFileSize(stats.totalBytes)}</span>
            </div>

            <div className={styles.listActions}>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={disabled || uploading}
                leftIcon={<Trash2 size={13} />}
                onClick={clearAll}
              >
                Xóa tất cả
              </Button>
              {onUpload && (
                <Button
                  type="button"
                  variant="primary"
                  size="sm"
                  loading={uploading}
                  disabled={disabled}
                  leftIcon={<Upload size={13} />}
                  onClick={handleUploadClick}
                >
                  Tải lên ({stats.fileCount})
                </Button>
              )}
            </div>
          </div>

          <ul className={styles.fileList}>
            {items.map((item) => {
              const Icon = pickFileIcon(item);
              return (
                <li key={item.id} className={styles.fileRow}>
                  <span className={styles.fileIcon} aria-hidden="true">
                    <Icon size={16} />
                  </span>
                  <div className={styles.fileMeta}>
                    <span className={styles.fileName}>{item.name}</span>
                    {item.folder && (
                      <span className={`mono ${styles.fileFolder}`} title={item.path}>
                        <Folder size={11} />
                        <span>{item.folder}/</span>
                      </span>
                    )}
                  </div>
                  <span className={`mono ${styles.fileSize}`}>{formatFileSize(item.size)}</span>
                  <button
                    type="button"
                    className={styles.removeBtn}
                    disabled={disabled || uploading}
                    aria-label={`Xóa ${item.name}`}
                    onClick={() => removeItem(item.id)}
                  >
                    <X size={14} />
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
};
