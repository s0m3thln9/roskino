'use client';

import { useRef, useState, type CSSProperties, type MouseEvent, type PointerEvent } from 'react';
import type { Banner } from '@/entities/banner';
import { MEDIA_QUERIES } from '@/shared/config';
import { Link } from '@/shared/i18n';
import { cn } from '@/shared/lib';
import { AdaptiveImage, SlideIndicator } from '@/shared/ui';

type BannerCarouselProps = {
  banners: Banner[];
  slideLabelPrefix: string;
  className?: string;
};

const SWIPE_INTENT_DISTANCE = 8;
const MIN_SWIPE_DISTANCE = 24;

type Swipe = {
  id: number;
  x: number;
  y: number;
  horizontal: boolean;
};

export function BannerCarousel({ banners, slideLabelPrefix, className }: BannerCarouselProps) {
  const [active, setActive] = useState(0);
  const swipe = useRef<Swipe | null>(null);
  const suppressClick = useRef(false);

  const activeIndex = banners[active] ? active : 0;

  if (banners.length === 0) return null;

  const getLabel = (index: number) => `${slideLabelPrefix} ${index + 1}`;

  function startSwipe(event: PointerEvent<HTMLElement>) {
    swipe.current = null;
    if (!event.isPrimary) return;
    suppressClick.current = false;
    if (
      event.pointerType === 'touch' &&
      banners.length > 1 &&
      !window.matchMedia(MEDIA_QUERIES.md).matches
    ) {
      swipe.current = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        horizontal: false,
      };
    }
  }

  function trackSwipe(event: PointerEvent<HTMLElement>) {
    const start = swipe.current;
    if (start?.id !== event.pointerId || start.horizontal) return;

    const horizontal = Math.abs(event.clientX - start.x);
    const vertical = Math.abs(event.clientY - start.y);
    if (Math.max(horizontal, vertical) < SWIPE_INTENT_DISTANCE || horizontal === vertical) return;

    if (vertical > horizontal) {
      swipe.current = null;
      return;
    }

    start.horizontal = true;
    suppressClick.current = true;
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function endSwipe(event: PointerEvent<HTMLElement>) {
    const start = swipe.current;
    if (start?.id !== event.pointerId) return;
    swipe.current = null;

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.abs(dx) < MIN_SWIPE_DISTANCE) return;
    if (!start.horizontal && Math.abs(dx) <= Math.abs(dy)) return;

    suppressClick.current = true;
    const direction = dx < 0 ? 1 : -1;
    setActive((index) => {
      const current = banners[index] ? index : 0;
      return (current + direction + banners.length) % banners.length;
    });
  }

  function preventSwipeClick(event: MouseEvent<HTMLElement>) {
    if (!suppressClick.current || event.detail === 0) return;
    suppressClick.current = false;
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <section
      className={cn(
        'relative isolate w-full touch-pan-y touch-pinch-zoom overflow-hidden md:touch-auto',
        className,
      )}
      onPointerDown={startSwipe}
      onPointerMove={trackSwipe}
      onPointerUp={endSwipe}
      onPointerCancel={(event) => {
        if (swipe.current?.id === event.pointerId) swipe.current = null;
      }}
      onClickCapture={preventSwipeClick}
    >
      <div className="bg-[#141414]">
        {banners.map((banner, index) => {
          const isActive = index === activeIndex;
          const { image } = banner;
          const mobile = image.mobile ?? image;
          const desktopRatio =
            image.width && image.height ? `${image.width} / ${image.height}` : '16 / 9';
          const mobileRatio =
            mobile.width && mobile.height ? `${mobile.width} / ${mobile.height}` : desktopRatio;

          const content = (
            <AdaptiveImage
              image={image}
              alt={image.alt || banner.title}
              fill
              sizes="100vw"
              loading="eager"
              fetchPriority={index === 0 ? 'high' : 'low'}
              style={
                {
                  '--banner-ratio': desktopRatio,
                  '--banner-mobile-ratio': mobileRatio,
                } as CSSProperties
              }
              className="relative! block aspect-[auto_var(--banner-mobile-ratio)] h-auto! w-full md:aspect-[auto_var(--banner-ratio)]"
            />
          );

          return (
            <div
              key={banner.id}
              inert={!isActive}
              className={cn(
                'motion-safe:transition-opacity motion-safe:duration-300',
                isActive
                  ? 'relative z-1 opacity-100'
                  : 'pointer-events-none absolute inset-x-0 top-0 opacity-0 motion-safe:delay-150',
              )}
            >
              {banner.href.startsWith('http') ? (
                <a
                  href={banner.href}
                  target="_blank"
                  rel="noreferrer"
                  aria-label={banner.title}
                  className="block"
                >
                  {content}
                </a>
              ) : (
                <Link href={banner.href} aria-label={banner.title} className="block">
                  {content}
                </Link>
              )}
            </div>
          );
        })}
      </div>
      <SlideIndicator
        count={banners.length}
        activeIndex={activeIndex}
        onSelect={setActive}
        getLabel={getLabel}
        className="absolute right-10 bottom-10 max-md:hidden lg:right-[163px]"
      />
      <SlideIndicator
        count={banners.length}
        activeIndex={activeIndex}
        onSelect={setActive}
        getLabel={getLabel}
        orientation="horizontal"
        className="absolute inset-x-4 bottom-2 justify-center md:hidden"
      />
    </section>
  );
}
