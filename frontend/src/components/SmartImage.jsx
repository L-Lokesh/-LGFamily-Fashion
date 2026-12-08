import { useState } from 'react';

export default function SmartImage({ src, alt = '', className = '', fallback = '/seed/fallback-product.svg', ...rest }) {
  const [source, setSource] = useState(src || fallback);

  return (
    <img
      src={source}
      alt={alt}
      loading={rest.loading || 'lazy'}
      decoding="async"
      className={className}
      onError={() => {
        if (source !== fallback) setSource(fallback);
      }}
      {...rest}
    />
  );
}
