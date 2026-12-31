import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Image as ImageIcon, ImageOff, Maximize2, RefreshCw, X } from 'lucide-react';
import { Button } from '../Button/Button';
import styles from './ImageFigure.module.css';

const UNSAFE_SCHEME_RE = /^(javascript|vbscript):/i;
const DATA_IMAGE_RE = /^data:image\//i;

/**
 * Chuẩn hóa URL ảnh và chặn các scheme nguy hiểm (javascript:, vbscript:, data: không phải ảnh).
 * Trả về chuỗi URL an toàn hoặc null nếu rỗng / không hợp lệ.
 */
export function getSafeImageSrc(raw) {
  if (typeof raw !== 'string') return null;

  const cleaned = raw.replace(/^[\s\u0000-\u001F\u007F]+/, '').trim();
  if (!cleaned) return null;

  // Loại bỏ khoảng trắng và ký tự điều khiển trước khi kiểm tra scheme để chặn obfuscation (vd: java\tscript:)
  const normalized = cleaned.replace(/[\s\u0000-\u001F\u007F]+/g, '');
  if (UNSAFE_SCHEME_RE.test(normalized)) return null;
  if (/^data:/i.test(normalized) && !DATA_IMAGE_RE.test(normalized)) return null;

  return cleaned;
}

const alignClassMap = {
  left: styles.alignLeft,
  center: styles.alignCenter,
  right: styles.alignRight,
};

const fitClassMap = {
  cover: styles.fitCover,
  contain: styles.fitContain,
};

function resolveDimension(val) {
  if (typeof val === 'number' && Number.isFinite(val)) return `${val}px`;
  if (typeof val === 'string' && val.trim()) return val.trim();
  return undefined;
}

export const ImageFigure = ({
  src,
  alt = '',
  label,
  caption,
  aspectRatio = 'auto',
  fit = 'cover',
  align = 'center',
  maxWidth,
  framed = true,
  zoomable = true,
  loading = 'lazy',
  onLoad,
  onError,
  className = '',
  style,
  ...rest
}) => {
  const safeSrc = useMemo(() => getSafeImageSrc(src), [src]);
  const [status, setStatus] = useState(() => (safeSrc ? 'loading' : 'empty'));
  const [retryKey, setRetryKey] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const imgRef = useRef(null);
  const triggerBtnRef = useRef(null);
  const closeBtnRef = useRef(null);
  const wasOpenRef = useRef(false);
  const prevSrcRef = useRef(safeSrc);

  useEffect(() => {
    if (prevSrcRef.current === safeSrc) return;
    prevSrcRef.current = safeSrc;
    setRetryKey(0);
    setLightboxOpen(false);
    setStatus(safeSrc ? 'loading' : 'empty');
  }, [safeSrc]);

  useEffect(() => {
    if (!safeSrc) return;
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setStatus((prev) => (prev === 'loaded' ? prev : 'loaded'));
    }
  }, [safeSrc, retryKey]);

  const closeLightbox = useCallback(() => {
    setLightboxOpen(false);
  }, []);

  useEffect(() => {
    if (lightboxOpen) {
      wasOpenRef.current = true;
      const prevOverflow = document.body.style.overflow;
      document.body.style.overflow = 'hidden';

      const handleKeyDown = (e) => {
        if (e.key === 'Escape') {
          e.preventDefault();
          closeLightbox();
        }
      };

      window.addEventListener('keydown', handleKeyDown);
      closeBtnRef.current?.focus();

      return () => {
        document.body.style.overflow = prevOverflow;
        window.removeEventListener('keydown', handleKeyDown);
      };
    }

    if (wasOpenRef.current) {
      wasOpenRef.current = false;
      triggerBtnRef.current?.focus();
    }
    return undefined;
  }, [lightboxOpen, closeLightbox]);

  const handleImgLoad = (e) => {
    setStatus('loaded');
    if (onLoad) onLoad(e);
  };

  const handleImgError = (e) => {
    setStatus('error');
    setLightboxOpen(false);
    if (onError) onError(e);
  };

  const handleRetry = () => {
    if (!safeSrc) return;
    setStatus('loading');
    setRetryKey((k) => k + 1);
  };

  const resolvedMaxWidth = resolveDimension(maxWidth);
  const figureStyle = resolvedMaxWidth ? { maxWidth: resolvedMaxWidth, ...style } : style;

  const hasCustomRatio = Boolean(aspectRatio && aspectRatio !== 'auto');
  const mediaBoxStyle = hasCustomRatio ? { aspectRatio } : undefined;

  const canZoom = Boolean(zoomable && safeSrc && status === 'loaded');
  const dialogLabel = label || alt || 'Xem hình ảnh phóng to';

  const figureClasses = [
    styles.figure,
    framed ? styles.framed : styles.frameless,
    alignClassMap[align] || styles.alignCenter,
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const mediaBoxClasses = [
    styles.mediaBox,
    hasCustomRatio ? styles.mediaBoxRatio : '',
    status === 'loading' ? styles.mediaBoxLoading : '',
  ]
    .filter(Boolean)
    .join(' ');

  const imgClasses = [
    styles.image,
    fitClassMap[fit] || styles.fitCover,
    status === 'loaded' ? styles.imageLoaded : '',
  ]
    .filter(Boolean)
    .join(' ');

  const mediaContent = (
    <div className={mediaBoxClasses} style={mediaBoxStyle}>
      {status === 'empty' && (
        <div className={styles.fallback} role="status">
          <ImageIcon size={28} aria-hidden="true" className={styles.fallbackEmptyIcon} />
          <span className={styles.fallbackTitle}>Chưa có hình ảnh minh họa</span>
        </div>
      )}

      {status === 'error' && (
        <div className={styles.fallback} role="alert">
          <ImageOff size={28} aria-hidden="true" className={styles.fallbackErrorIcon} />
          <span className={styles.fallbackTitle}>Không thể tải hình ảnh</span>
          {alt && <span className={styles.fallbackAlt}>{alt}</span>}
          <Button
            variant="outline"
            size="sm"
            leftIcon={<RefreshCw size={13} />}
            onClick={handleRetry}
          >
            Thử tải lại
          </Button>
        </div>
      )}

      {safeSrc && status !== 'error' && (
        <>
          <img
            key={`${safeSrc}::${retryKey}`}
            ref={imgRef}
            src={safeSrc}
            alt={alt}
            loading={loading}
            className={imgClasses}
            onLoad={handleImgLoad}
            onError={handleImgError}
          />
          {status === 'loading' && (
            <div className={styles.skeleton} aria-hidden="true" />
          )}
        </>
      )}
    </div>
  );

  const lightboxNode =
    lightboxOpen && safeSrc && typeof document !== 'undefined'
      ? createPortal(
          <div
            className={styles.lightboxBackdrop}
            role="dialog"
            aria-modal="true"
            aria-label={dialogLabel}
            onClick={closeLightbox}
          >
            <div
              className={styles.lightboxDialog}
              onClick={(e) => e.stopPropagation()}
            >
              <div className={styles.lightboxHeader}>
                <div className={styles.lightboxTitleWrap}>
                  {label && <span className={`mono ${styles.figureLabel}`}>{label}</span>}
                  <span className={styles.lightboxTitle}>{alt || label || 'Xem hình ảnh'}</span>
                </div>
                <button
                  ref={closeBtnRef}
                  type="button"
                  className={styles.lightboxClose}
                  aria-label="Đóng xem phóng to"
                  onClick={closeLightbox}
                >
                  <X size={18} aria-hidden="true" />
                </button>
              </div>

              <div className={styles.lightboxBody}>
                <img src={safeSrc} alt={alt} className={styles.lightboxImg} />
              </div>

              {caption && (
                <div className={styles.lightboxFooter}>
                  <span className={styles.captionText}>{caption}</span>
                </div>
              )}
            </div>
          </div>,
          document.body,
        )
      : null;

  return (
    <figure className={figureClasses} style={figureStyle} {...rest}>
      {canZoom ? (
        <button
          ref={triggerBtnRef}
          type="button"
          className={styles.zoomTrigger}
          aria-label={`Phóng to hình ảnh: ${alt || label || 'minh họa'}`}
          onClick={() => setLightboxOpen(true)}
        >
          {mediaContent}
          <span className={styles.zoomBadge} aria-hidden="true">
            <Maximize2 size={14} />
          </span>
        </button>
      ) : (
        mediaContent
      )}

      {(label || caption) && (
        <figcaption
          className={`${styles.caption} ${framed ? styles.captionFramed : styles.captionFrameless}`}
        >
          {label && <span className={`mono ${styles.figureLabel}`}>{label}</span>}
          {caption && <span className={styles.captionText}>{caption}</span>}
        </figcaption>
      )}

      {lightboxNode}
    </figure>
  );
};

const gapClassMap = {
  sm: styles.gapSm,
  md: styles.gapMd,
  lg: styles.gapLg,
};

const splitLeftClassMap = {
  sm: styles.splitLeftSm,
  md: styles.splitLeftMd,
  lg: styles.splitLeftLg,
};

const splitRightClassMap = {
  sm: styles.splitRightSm,
  md: styles.splitRightMd,
  lg: styles.splitRightLg,
};

const wrapSizeClassMap = {
  sm: styles.wrapSm,
  md: styles.wrapMd,
  lg: styles.wrapLg,
};

export const ImageTextLayout = ({
  media,
  children,
  layout = 'split',
  mediaPosition = 'right',
  mediaSize = 'md',
  verticalAlign = 'start',
  gap = 'md',
  surface = false,
  className = '',
  style,
  ...rest
}) => {
  const isSide = mediaPosition === 'left' || mediaPosition === 'right';
  const useWrap = layout === 'wrap' && isSide;

  const hostClasses = [
    styles.layoutHost,
    gapClassMap[gap] || styles.gapMd,
    surface ? styles.surface : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  if (useWrap) {
    const mediaWrapClasses = [
      styles.mediaSlotWrap,
      mediaPosition === 'left' ? styles.mediaWrapLeft : styles.mediaWrapRight,
      wrapSizeClassMap[mediaSize] || styles.wrapMd,
    ].join(' ');

    return (
      <div className={hostClasses} style={style} {...rest}>
        <div className={styles.layoutWrap}>
          <div className={mediaWrapClasses}>{media}</div>
          <div className={styles.textWrap}>{children}</div>
        </div>
      </div>
    );
  }

  const splitModifier = !isSide
    ? styles.splitStacked
    : mediaPosition === 'left'
      ? splitLeftClassMap[mediaSize] || splitLeftClassMap.md
      : splitRightClassMap[mediaSize] || splitRightClassMap.md;

  const alignModifier = isSide
    ? verticalAlign === 'center'
      ? styles.alignCenterItems
      : styles.alignStart
    : '';

  const splitClasses = [styles.layoutSplit, splitModifier, alignModifier]
    .filter(Boolean)
    .join(' ');

  const mediaFirst = mediaPosition === 'left' || mediaPosition === 'top';
  const mediaNode = <div className={styles.mediaSlot}>{media}</div>;
  const textNode = <div className={styles.textSplit}>{children}</div>;

  return (
    <div className={hostClasses} style={style} {...rest}>
      <div className={splitClasses}>
        {mediaFirst ? (
          <>
            {mediaNode}
            {textNode}
          </>
        ) : (
          <>
            {textNode}
            {mediaNode}
          </>
        )}
      </div>
    </div>
  );
};
