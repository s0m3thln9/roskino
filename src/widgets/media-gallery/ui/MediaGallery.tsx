'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { MediaItem, MediaType } from '@/entities/media';
import { useSearchParams } from 'next/navigation';
import { Link, usePathname } from '@/shared/i18n';
import { cn } from '@/shared/lib';
import { Hyphenated, Icon, PlayButton, RoundButton, Video } from '@/shared/ui';

type MediaGalleryProps = {
  title: string;
  items: Record<MediaType, MediaItem[]>;
  years: number[];
  year: number;
  initialType: MediaType;
  labels: {
    photo: string;
    video: string;
    previous: string;
    next: string;
    play: string;
    empty: string;
  };
  showArchive: boolean;
  className?: string;
};

const MAX_THUMBNAILS = 5;

export function MediaGallery({
  title,
  items,
  years,
  year,
  initialType,
  labels,
  showArchive,
  className,
}: MediaGalleryProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const buildHref = ({ type: nextType, year: nextYear }: { type?: MediaType; year?: number }) => {
    const params = new URLSearchParams(searchParams.toString());
    if (nextType) params.set('media', nextType);
    if (nextYear) params.set('year', String(nextYear));
    const query = params.toString();
    return query ? `${pathname}?${query}` : pathname;
  };
  const [type, setType] = useState(initialType);
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const typeItems = items[type];
  const activeIndex = typeItems[selectedIndex] ? selectedIndex : 0;
  const thumbnailStart = Math.max(
    0,
    Math.min(activeIndex - Math.floor(MAX_THUMBNAILS / 2), typeItems.length - MAX_THUMBNAILS),
  );
  const thumbnails = typeItems.slice(thumbnailStart, thumbnailStart + MAX_THUMBNAILS);
  const selectType = (value: MediaType) => {
    setType(value);
    setSelectedIndex(0);
    setPlayingId(null);
    const url = new URL(window.location.href);
    url.searchParams.set('media', value);
    window.history.replaceState(null, '', url);
  };
  const yearIndex = years.indexOf(year);
  const previousYear = years[yearIndex + 1];
  const nextYear = years[yearIndex - 1];

  return (
    <section className={cn('flex flex-col gap-5 text-white md:gap-7', className)}>
      <h2 className="mb-10 px-5 typo-headline-2 max-md:text-[2.25rem] md:mb-8 md:px-0 md:font-medium">
        <Hyphenated text={title} />
      </h2>

      <div className="flex flex-wrap items-center justify-between gap-6 max-md:px-5">
        <ul className="flex items-center gap-5 md:gap-8">
          {(['photo', 'video'] as const).map((value) => (
            <li key={value}>
              <button
                type="button"
                onClick={() => selectType(value)}
                aria-pressed={type === value}
                className={cn(
                  'typo-text-3 transition-opacity md:typo-title md:uppercase',
                  type === value ? 'text-red max-md:font-medium' : 'opacity-50 hover:opacity-80',
                )}
              >
                {labels[value]}
              </button>
            </li>
          ))}
        </ul>

        {showArchive && years.length > 1 && (
          <div className="flex items-center gap-4 md:gap-8">
            <Link
              href={previousYear ? buildHref({ year: previousYear }) : '#'}
              scroll={false}
              aria-disabled={!previousYear}
              aria-label={labels.previous}
              className={cn('p-0.5', !previousYear && 'pointer-events-none opacity-30')}
            >
              <Icon name="triangle-left" />
            </Link>
            {years.map((item) => (
              <Link
                key={item}
                href={buildHref({ year: item })}
                scroll={false}
                aria-current={item === year ? 'true' : undefined}
                className={cn('typo-title uppercase', item === year ? 'text-red' : 'opacity-50')}
              >
                {item}
              </Link>
            ))}
            <Link
              href={nextYear ? buildHref({ year: nextYear }) : '#'}
              scroll={false}
              aria-disabled={!nextYear}
              aria-label={labels.next}
              className={cn('p-0.5', !nextYear && 'pointer-events-none opacity-30')}
            >
              <Icon name="triangle-right" />
            </Link>
          </div>
        )}
      </div>

      {typeItems.length > 0 && (
        <ul className="-mx-5 flex snap-x snap-mandatory [scrollbar-width:none] gap-1 overflow-x-auto md:hidden">
          {typeItems.map((item) => (
            <li
              key={item.id}
              className="relative aspect-[338/180] w-[86.7%] shrink-0 snap-start overflow-hidden bg-black"
            >
              {item.type === 'video' ? (
                playingId === item.id ? (
                  <Video video={item.video} controls autoPlay className="size-full object-cover" />
                ) : (
                  <>
                    {item.video.poster && (
                      <Image
                        src={(item.video.poster.mobile ?? item.video.poster).url}
                        alt={item.video.poster.alt}
                        fill
                        sizes="340px"
                        className="object-cover"
                      />
                    )}
                    <span className="absolute inset-0 flex items-center justify-center">
                      <PlayButton label={labels.play} onClick={() => setPlayingId(item.id)} />
                    </span>
                  </>
                )
              ) : (
                <Image
                  src={(item.image.mobile ?? item.image).url}
                  alt={item.image.alt}
                  fill
                  sizes="340px"
                  className="object-cover"
                />
              )}
            </li>
          ))}
        </ul>
      )}

      {typeItems.length === 0 ? (
        <p className="typo-text-3 text-white/50">{labels.empty}</p>
      ) : (
        <div className="relative left-1/2 mb-13 w-screen -translate-x-1/2 max-md:hidden">
          <div className="relative overflow-clip [--slide-gap:0.5rem] [--slide-width:88.7%]">
            <div
              key={type}
              className="flex gap-(--slide-gap) motion-safe:transition-transform motion-safe:duration-300 motion-safe:ease-out"
              style={{
                transform: `translateX(calc(-${activeIndex} * (var(--slide-width) + var(--slide-gap))))`,
              }}
            >
              {typeItems.map((item, index) => {
                const isActive = index === activeIndex;
                const isActiveVideo = isActive && item.type === 'video';
                const poster = isActiveVideo ? item.video.poster : item.image;

                return (
                  <div
                    key={item.id}
                    inert={!isActive}
                    className="relative aspect-[1277/682] w-(--slide-width) shrink-0 overflow-hidden bg-black"
                  >
                    {isActiveVideo && playingId === item.id ? (
                      <Video
                        video={item.video}
                        controls
                        autoPlay
                        className="size-full object-cover"
                      />
                    ) : (
                      <>
                        {poster && (
                          <Image
                            src={poster.url}
                            alt={isActive ? poster.alt : ''}
                            fill
                            sizes="90vw"
                            className="object-cover"
                          />
                        )}
                        {isActiveVideo && (
                          <span className="absolute inset-0 flex items-center justify-center">
                            <PlayButton label={labels.play} onClick={() => setPlayingId(item.id)} />
                          </span>
                        )}
                      </>
                    )}
                  </div>
                );
              })}
            </div>
            {activeIndex < typeItems.length - 1 && (
              <button
                type="button"
                aria-label={labels.next}
                onClick={() => setSelectedIndex(activeIndex + 1)}
                className="absolute inset-y-0 right-0 left-[calc(var(--slide-width)+var(--slide-gap))]"
              />
            )}
          </div>

          {typeItems.length > 1 && (
            <div className="absolute bottom-0 left-1/2 flex w-fit max-w-full -translate-x-1/2 translate-y-1/2 items-center">
              <RoundButton
                label={labels.previous}
                variant="glass"
                disabled={activeIndex === 0}
                onClick={() => setSelectedIndex(activeIndex - 1)}
                className="relative z-10 -mr-5"
              >
                <Icon name="arrow-back" />
              </RoundButton>
              <ul className="flex gap-[2px]">
                {thumbnails.map((item, offset) => {
                  const index = thumbnailStart + offset;

                  return (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedIndex(index)}
                        aria-current={index === activeIndex ? 'true' : undefined}
                        className="relative block size-25 overflow-hidden rounded-md aria-current:after:absolute aria-current:after:inset-0 aria-current:after:rounded-[inherit] aria-current:after:border-2 aria-current:after:border-white"
                      >
                        <Image
                          src={item.image.url}
                          alt={item.image.alt}
                          fill
                          sizes="100px"
                          className="object-cover"
                        />
                      </button>
                    </li>
                  );
                })}
              </ul>
              <RoundButton
                label={labels.next}
                variant="glass"
                disabled={activeIndex === typeItems.length - 1}
                onClick={() => setSelectedIndex(activeIndex + 1)}
                className="relative z-10 -ml-5"
              >
                <Icon name="arrow-forward" />
              </RoundButton>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
