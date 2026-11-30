'use client';

import { useFormatter } from 'next-intl';
import type { ReactNode } from 'react';
import { cn } from '@/shared/lib';
import { Icon } from '@/shared/ui';
import type { ProgramEventPreview } from '../model/schema';
import { CLOSED_PROGRAM_CATEGORY_BORDER } from './programColors';

export type ProgramRowVariant = 'people' | 'projects';

type ProgramRowProps = {
  event: ProgramEventPreview;
  expanded: boolean;
  variant?: ProgramRowVariant;
  categoryLabel: string;
  onToggle: () => void;
  expandLabel: string;
  children?: ReactNode;
};

const HATCHED_BACKGROUND = 'bg-[url(/images/schedule-gap-dark.svg)]';

export function ProgramRow({
  event,
  expanded,
  variant,
  categoryLabel,
  onToggle,
  expandLabel,
  children,
}: ProgramRowProps) {
  const format = useFormatter();
  const time = (iso: string) =>
    format.dateTime(new Date(iso), {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
      timeZone: 'Europe/Moscow',
    });

  const isBreak = event.kind === 'break';
  const isPeople = expanded && variant === 'people';
  const room = event.room?.trim();

  const content = (
    <span className="flex min-w-0 flex-1 flex-col gap-1 text-left md:gap-2">
      <span
        className={cn(
          'flex flex-wrap items-baseline gap-x-4 typo-text-4 md:typo-text-2',
          expanded ? 'text-black' : 'text-black/50',
        )}
      >
        <span className="whitespace-nowrap">
          {time(event.startsAt)} - {time(event.endsAt)}
        </span>
        {room && (
          <span className="inline-flex min-w-0 items-baseline gap-4">
            <span aria-hidden="true">/</span>
            <span className="[overflow-wrap:anywhere]">{room}</span>
          </span>
        )}
      </span>
      {isBreak ? (
        <span className="flex flex-col gap-1 typo-text-5 md:gap-0">
          <span className="[overflow-wrap:anywhere] whitespace-pre-line">{event.title}</span>
          {event.place && <span className="max-md:leading-8">{event.place}</span>}
        </span>
      ) : (
        <span className="flex flex-col">
          <span className="mt-1 typo-text-8 [overflow-wrap:anywhere] whitespace-pre-line md:mt-0">
            {event.title}
          </span>
          {event.showCategoryLabel !== false && (
            <span className="typo-text-4 text-dark-grey md:typo-text-3">{categoryLabel}</span>
          )}
        </span>
      )}
    </span>
  );

  const headerClassName = cn(
    'flex w-full items-center gap-6 border-l-10 pt-4 pr-10 pb-5 pl-7.5 text-black md:py-5',
    isBreak
      ? cn('border-black max-md:pb-6.5', HATCHED_BACKGROUND)
      : CLOSED_PROGRAM_CATEGORY_BORDER[event.category],
    event.hasDetails && 'transition-colors hover:bg-grey/50',
  );

  return (
    <li className={cn('flex flex-col', isPeople && 'bg-grey/50')}>
      {event.hasDetails ? (
        <button
          type="button"
          onClick={onToggle}
          aria-expanded={expanded}
          aria-label={expandLabel}
          className={headerClassName}
        >
          {content}
          <Icon name={expanded ? 'chevron-up' : 'chevron-down'} className="shrink-0" />
        </button>
      ) : (
        <div className={headerClassName}>{content}</div>
      )}

      {expanded && children}
    </li>
  );
}
