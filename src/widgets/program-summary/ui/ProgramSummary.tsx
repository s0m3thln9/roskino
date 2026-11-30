'use client';

import Image from 'next/image';
import { useLocale, useTranslations } from 'next-intl';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  PROGRAM_CATEGORY_BORDER,
  type ProgramSummary as ProgramSummaryData,
} from '@/entities/program-event';
import { cn } from '@/shared/lib';
import { buttonVariants, Hyphenated, Icon, RoundButton } from '@/shared/ui';

const SCHEDULE_GAP_MS = 30 * 60 * 1000;

type ProgramSummaryProps = {
  summary: ProgramSummaryData;
  title: string;
  labels: { previous: string; next: string; register: string };
  className?: string;
};

export function ProgramSummary({ summary, title, labels, className }: ProgramSummaryProps) {
  const locale = useLocale();
  const t = useTranslations('Market.programCategories');
  const timeFormatter = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: 'Europe/Moscow',
      }),
    [locale],
  );
  const formatTime = (iso: string) => timeFormatter.format(new Date(iso));
  const [activeDay, setActiveDay] = useState(0);
  const roomsRef = useRef<HTMLDivElement>(null);
  const [scrollEdges, setScrollEdges] = useState({ start: true, end: true });

  const updateScrollEdges = useCallback(() => {
    const element = roomsRef.current;
    if (!element) return;
    const left = element.scrollLeft;
    const right = left + element.clientWidth;
    const rooms = Array.from(element.children) as HTMLElement[];
    const visibleHeight = Math.max(
      0,
      ...rooms
        .filter(
          (room) => room.offsetLeft < right - 1 && room.offsetLeft + room.offsetWidth > left + 1,
        )
        .map((room) => room.offsetHeight),
    );
    element.style.height = `${visibleHeight + parseFloat(getComputedStyle(element).paddingBottom)}px`;
    setScrollEdges({
      start: left <= 1,
      end: right >= element.scrollWidth - 1,
    });
  }, []);

  useEffect(() => {
    const element = roomsRef.current;
    if (!element) return;
    element.scrollTo({ left: 0 });
    updateScrollEdges();
    const observer = new ResizeObserver(updateScrollEdges);
    observer.observe(element);
    Array.from(element.children).forEach((room) => observer.observe(room));
    return () => observer.disconnect();
  }, [activeDay, updateScrollEdges]);

  const scrollRooms = (direction: 1 | -1) => {
    const element = roomsRef.current;
    const [first, second] = Array.from(
      element?.querySelectorAll<HTMLElement>('[data-room-header]') ?? [],
    );
    if (!element || !first) return;
    const step = second ? second.offsetLeft - first.offsetLeft : first.offsetWidth;
    element.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const day = summary.days[activeDay] ?? summary.days[0];
  if (!day) return null;

  const dayStart = Math.min(
    ...day.rooms.flatMap((room) => room.events.map((event) => Date.parse(event.startsAt))),
  );
  const roomItems = day.rooms.map((room) =>
    room.events.map((event, index) => {
      const previousEnd = index === 0 ? dayStart : Date.parse(room.events[index - 1]!.endsAt);
      return {
        event,
        topic: event.title.includes('\n') ? null : event.topic,
        hasGap: Date.parse(event.startsAt) - previousEnd > SCHEDULE_GAP_MS,
      };
    }),
  );

  return (
    <section
      className={cn('relative flex min-w-0 flex-col gap-7.5 text-white md:gap-10', className)}
    >
      <Image
        src="/images/program-stripes.svg"
        alt=""
        aria-hidden
        width={370}
        height={398}
        className="pointer-events-none absolute top-[93px] right-[calc((100%-100vw)/2)] hidden lg:block"
      />

      <h2 className="relative mb-7.5 typo-headline-2 md:mb-5 md:font-medium">
        <Hyphenated text={title} />
      </h2>

      <div className="relative flex items-center justify-between gap-6">
        <ul className="flex items-center gap-8">
          {summary.days.map((item, index) => (
            <li key={item.date}>
              <button
                type="button"
                onClick={() => setActiveDay(index)}
                aria-current={index === activeDay ? 'true' : undefined}
                className={cn(
                  'typo-title whitespace-nowrap uppercase transition-opacity',
                  index === activeDay ? 'opacity-100' : 'opacity-50 hover:opacity-80',
                )}
              >
                {index === activeDay ? item.label : `/ ${index + 1}`}
              </button>
            </li>
          ))}
        </ul>
        <div className="z-10 flex items-center gap-2.5 max-md:hidden lg:absolute lg:top-[calc(100%+60px)] lg:right-0">
          <RoundButton
            label={labels.previous}
            variant="glass"
            disabled={scrollEdges.start}
            onClick={() => scrollRooms(-1)}
          >
            <Icon name="arrow-back" />
          </RoundButton>
          <RoundButton
            label={labels.next}
            variant="glass"
            disabled={scrollEdges.end}
            onClick={() => scrollRooms(1)}
          >
            <Icon name="arrow-forward" />
          </RoundButton>
        </div>
      </div>

      <div
        ref={roomsRef}
        onScroll={updateScrollEdges}
        className="relative flex snap-x snap-mandatory [scrollbar-width:none] items-start gap-5 overflow-x-auto overflow-y-hidden pb-2 md:max-w-[808px] md:gap-25"
      >
        {day.rooms.map((room, roomIndex) => {
          return (
            <div
              key={room.name}
              className="flex w-full shrink-0 snap-start flex-col gap-4 md:w-[354px] md:gap-6"
            >
              <div data-room-header className="flex flex-col">
                <div aria-hidden className="flex gap-2 md:hidden">
                  {day.rooms.map((item, index) => (
                    <span
                      key={item.name}
                      className={cn(
                        'h-0.5 flex-1',
                        index === roomIndex ? 'bg-white' : 'bg-white/40',
                      )}
                    />
                  ))}
                </div>
                <h3 className="flex h-20 items-center typo-title uppercase md:border-t-2 md:border-white">
                  {room.name}
                </h3>
              </div>
              <ul className="flex flex-col">
                {roomItems[roomIndex]!.map(({ event, topic, hasGap }, index) => (
                  <li
                    key={event.id}
                    className={cn('flex flex-col', index > 0 && !hasGap && 'pt-7.5')}
                  >
                    {hasGap && (
                      <div aria-hidden className="h-22 bg-[url(/images/schedule-gap.svg)]" />
                    )}
                    <div className={cn('flex flex-col gap-5', event.registrationUrl && 'md:pb-5')}>
                      <div
                        className={cn(
                          'flex flex-col gap-1 border-l-10 py-3 pl-7.5',
                          topic && 'gap-2 py-4 pr-5',
                          PROGRAM_CATEGORY_BORDER[event.category],
                        )}
                      >
                        <span className={cn('typo-text-2', topic ? 'text-white' : 'text-white/50')}>
                          {formatTime(event.startsAt)} - {formatTime(event.endsAt)}
                        </span>
                        {topic ? (
                          <span className="flex flex-col gap-1 font-sans tracking-normal">
                            <span className="typo-text-8 [overflow-wrap:anywhere] whitespace-pre-line text-white">
                              {topic}
                            </span>
                            <span className="typo-text-3 text-[#ffffffbf]">
                              {t(event.category)}
                            </span>
                          </span>
                        ) : (
                          <span className="typo-text-5 [overflow-wrap:anywhere] whitespace-pre-line">
                            {event.title}
                          </span>
                        )}
                      </div>
                      {event.registrationUrl && (
                        <a
                          href={event.registrationUrl}
                          target="_blank"
                          rel="noreferrer"
                          className={buttonVariants({ variant: 'secondary', width: 'full' })}
                        >
                          {labels.register}
                        </a>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}
