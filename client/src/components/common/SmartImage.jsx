import { useState, useEffect, useRef } from 'react';
import { resolveMediaUrl } from '../../services/api';

const FALLBACK_IMAGE = '/images/editorial/studio-rack.jpg';

const SmartImage = ({
  src,
  alt,
  className = '',
  eager = false,
  fallback = FALLBACK_IMAGE,
  onLoad,
  onError,
  ...rest
}) => {
  const [imgSrc, setImgSrc] = useState(resolveMediaUrl(src));
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setImgSrc(resolveMediaUrl(src));
    if (imgRef.current?.complete && imgRef.current?.naturalWidth > 0) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src]);

  return (
    <img
      ref={imgRef}
      src={imgSrc}
      alt={alt || 'ATELIER 09 Garment'}
      loading={eager ? 'eager' : 'lazy'}
      onLoad={(e) => {
        setLoaded(true);
        onLoad?.(e);
      }}
      onError={(e) => {
        if (imgSrc !== fallback) {
          setImgSrc(fallback);
        } else {
          setLoaded(true);
        }
        onError?.(e);
      }}
      className={`${!loaded ? 'animate-shimmer' : ''} ${className}`.trim()}
      {...rest}
    />
  );
};

export default SmartImage;
