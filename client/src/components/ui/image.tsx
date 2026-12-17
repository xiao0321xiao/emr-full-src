'use client';

import * as React from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';
type ImageFormat = 'jpg' | 'png' | 'webp' | 'bmp' | 'gif' | 'tiff';

type ImagePlaceholder = 'blur' | 'skeleton' | 'empty';

type NativeImgProps = React.ComponentPropsWithoutRef<'img'>;

export interface ImageProps extends NativeImgProps {
  quality?: number;
  format?: ImageFormat;
  breakpoints?: Array<number>;
  placeholder?: ImagePlaceholder;
}

const DEFAULT_QUALITY = 80;
const DEFAULT_RESOLUTIONS: number[] = [
  16, 32, 48, 64, 96, 128, 256, 384, 640, 750, 828, 1080, 1200, 1920, 2048,
  3840,
];

const SRC_ALLOWLIST = [
  '/runtime/api/v1/storage/object/',
  '/aily/api/v1/feisuda/attachments/',
  '/aily/api/v1/files/static/',
];

function getClosestResolution(target: number): number {
  return DEFAULT_RESOLUTIONS.reduce((prev, curr) => {
    return Math.abs(curr - target) < Math.abs(prev - target) ? curr : prev;
  });
}

function applyParamsToUrl(
  src: string,
  params: Record<string, string | number | undefined>,
): string {
  const search = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== null && v !== '')
    .map(([k, v]) => {
      return `${k},${v}`;
    })
    .join('/');
  if (!search) return src;

  const [pathAndQuery = '', hash] = src.split('#');
  const [base, query] = pathAndQuery.split('?');
  const urlParams = new URLSearchParams(query);
  urlParams.set('x-tos-process', `image/${search}`);

  return `${base}?${urlParams.toString()}${hash ? '#' + hash : ''}`;
}

function isTargetSrc(originSrc: string) {
  return SRC_ALLOWLIST.some((item) => originSrc.includes(item));
}

function supportWebp() {
  try {
    return (
      document
        .createElement('canvas')
        .toDataURL('image/webp')
        .indexOf('data:image/webp') === 0
    );
  } catch (err) {
    return false;
  }
}

function buildSrcSet(
  src: string,
  widths: number[],
  format: ImageFormat | undefined,
  quality: number,
  width?: number,
  sizes?: string,
): string | undefined {
  if (!widths || widths.length === 0 || (!width && !sizes)) return undefined;
  const fmt = format;
  if (width) {
    return [1, 2]
      .map((dpr) => {
        const targetWidth = getClosestResolution(width * dpr);
        return `${applyParamsToUrl(src, { resize: `w_${targetWidth}`, quality: `Q_${quality}`, format: fmt })} ${dpr}x`;
      })
      .join(', ');
  }
  return widths
    .map(
      (w) =>
        `${applyParamsToUrl(src, { resize: `w_${w}`, quality: `Q_${quality}`, format: fmt })} ${w}w`,
    )
    .join(', ');
}

export const Image = React.forwardRef<HTMLImageElement, ImageProps>(
  (
    {
      src,
      width,
      height,
      quality = DEFAULT_QUALITY,
      format,
      sizes,
      srcSet: userSrcSet,
      breakpoints = DEFAULT_RESOLUTIONS,
      className,
      loading = 'eager',
      decoding = 'async',
      placeholder = 'skeleton',
      ...rest
    },
    ref,
  ) => {
    const [loaded, setLoaded] = React.useState(false);
    const [errored, setErrored] = React.useState(false);
    const imgRef = React.useRef<HTMLImageElement | null>(null);
    React.useImperativeHandle(ref, () => imgRef.current as HTMLImageElement, []);
    React.useEffect(() => {
      const img = imgRef.current;
      if (img?.complete && img.naturalWidth > 0) setLoaded(true);
    }, [src]);

    const defaultFormat = React.useMemo(
      () => (supportWebp() ? 'webp' : undefined),
      [],
    );

    const handleLoad = React.useCallback(
      (e: React.SyntheticEvent<HTMLImageElement>) => {
        setLoaded(true);
        setErrored(false);
        rest.onLoad?.(e);
      },
      [rest.onLoad],
    );

    const handleError = React.useCallback(
      (e: React.SyntheticEvent<HTMLImageElement>) => {
        setErrored(true);
        setLoaded(false);
        rest.onError?.(e);
      },
      [rest.onError],
    );

    const showPlaceholder = !loaded && !errored && placeholder !== 'empty';

    const wrapperStyle =
      typeof width === 'number' && typeof height === 'number'
        ? { width, height }
        : undefined;

    const imgBaseClassName = cn(
      'bg-linear-to-b from-gray-50/20 to-gray-200/20 w-full h-full object-cover',
      loaded ? 'opacity-100' : 'opacity-0',
    );

    const placeholderElement = showPlaceholder ? (
      <Skeleton
        className={cn(
          'absolute inset-0 w-full h-full m-0 rounded-none',
          placeholder === 'blur' && 'bg-gradient-to-b from-[#ebf4ff] to-[#d6e8ff]',
        )}
        aria-hidden="true"
      />
    ) : null;

    const errorElement = errored ? (
      <div
        className={cn(
          'absolute inset-0 flex items-center justify-center bg-gradient-to-b from-[#ebf4ff] to-[#d6e8ff] text-muted-foreground',
        )}
        aria-hidden="true"
      >
        <ImageOff className="w-8 h-8 opacity-60" />
      </div>
    ) : null;

    if (typeof src !== 'string' || src === '') {
      return (
        <div
          ref={ref as React.Ref<HTMLDivElement>}
          className={cn('relative overflow-hidden', className)}
          style={wrapperStyle}
        >
          {placeholderElement}
          {errorElement}
        </div>
      );
    }

    // 当 src 不在白名单时，直接渲染原生 img，保留所有原生属性
    if (!isTargetSrc(src)) {
      return (
        <div
          className={cn('relative overflow-hidden', className)}
          style={wrapperStyle}
        >
          {placeholderElement}
          {errorElement}
          <img
            ref={imgRef}
            {...rest}
            src={src}
            width={width}
            height={height}
            sizes={sizes}
            srcSet={userSrcSet}
            className={cn(imgBaseClassName, 'relative z-10')}
            loading={loading}
            decoding={decoding}
            onLoad={handleLoad}
            onError={handleError}
          />
        </div>
      );
    }

    // 只有当 width 是数字类型时才进行 srcSet 优化
    const numericWidth = typeof width === 'number' ? width : undefined;

    // 用户传入的 srcSet 优先，否则生成优化的 srcSet
    const srcSet =
      userSrcSet ??
      buildSrcSet(
        src,
        breakpoints,
        format ?? (defaultFormat as ImageFormat),
        quality,
        numericWidth,
        sizes,
      );

    const baseSrc = applyParamsToUrl(src, {
      resize: numericWidth ? `w_${numericWidth}` : undefined,
      quality: `Q_${quality}`,
      format: format ?? defaultFormat,
    });

    return (
      <div
        className={cn('relative overflow-hidden', className)}
        style={wrapperStyle}
      >
        {placeholderElement}
        {errorElement}
        <img
          ref={imgRef}
          {...rest}
          src={baseSrc}
          width={width}
          height={height}
          sizes={sizes}
          srcSet={srcSet}
          className={cn(imgBaseClassName, 'relative z-10')}
          loading={loading}
          decoding={decoding}
          onLoad={handleLoad}
          onError={handleError}
        />
      </div>
    );
  },
);

Image.displayName = 'Image';

export default Image;
