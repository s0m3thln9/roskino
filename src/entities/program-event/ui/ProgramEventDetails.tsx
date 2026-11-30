'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { Person as PersonData } from '@/shared/api';
import { cn } from '@/shared/lib';
import { Person } from '@/shared/ui';
import type { ProgramEvent } from '../model/schema';
import { ProgramProjectCard } from './ProgramProjectCard';

type ProgramEventDetailsProps = {
  event: ProgramEvent;
  labels: {
    participants: string;
    moderators: string;
    description: string;
    minutes: string;
  };
  contentTypeLabels: Record<string, string>;
  genreLabels: Record<string, string>;
  className?: string;
};

function CompanyLogo({ company }: { company: ProgramEvent['companies'][number] }) {
  const [failedUrl, setFailedUrl] = useState<string | null>(null);
  const logo = company.logo;

  return (
    <li className="relative flex h-24 min-w-0 items-center justify-center text-center md:h-35">
      {logo && logo.url !== failedUrl ? (
        <Image
          src={logo.url}
          alt={logo.alt || company.name}
          fill
          unoptimized
          className="object-contain"
          onError={() => setFailedUrl(logo.url)}
        />
      ) : (
        <span className="typo-text-4 [overflow-wrap:anywhere]">{company.name}</span>
      )}
    </li>
  );
}

function PeopleList({ people }: { people: PersonData[] }) {
  return (
    <ul className="grid gap-x-10 gap-y-10 md:grid-cols-2 md:gap-y-12">
      {people.map((person) => (
        <li key={person.email ?? person.name}>
          <Person
            name={person.name}
            position={person.position}
            email={person.email}
            photoUrl={person.photo?.url}
          />
        </li>
      ))}
    </ul>
  );
}

export function ProgramEventDetails({
  event,
  labels,
  contentTypeLabels,
  genreLabels,
  className,
}: ProgramEventDetailsProps) {
  const hasParticipants = event.companies.length > 0 || event.participants.length > 0;
  const hasModerators = event.moderators.length > 0;
  const hasTopic = Boolean(event.topic?.trim());
  const hasTextOrPeople = hasTopic || hasParticipants || hasModerators;

  return (
    <div className={className}>
      {hasTextOrPeople && (
        <div className="flex flex-col gap-15 px-10 pt-5 pb-15 text-black md:gap-12 md:pb-12">
          {hasTopic && (
            <p className="typo-text-4 [overflow-wrap:anywhere] whitespace-pre-line">
              {event.topic}
            </p>
          )}
          {hasParticipants && (
            <section className="flex flex-col gap-8">
              <h4 className="typo-button">{labels.participants}</h4>
              {event.companies.length > 0 && (
                <ul className="grid max-w-[840px] grid-cols-2 gap-5 md:grid-cols-3 md:gap-8">
                  {event.companies.map((company) => (
                    <CompanyLogo key={company.id} company={company} />
                  ))}
                </ul>
              )}
              {event.participants.length > 0 && <PeopleList people={event.participants} />}
            </section>
          )}
          {hasModerators && (
            <section className="flex flex-col gap-8">
              <h4 className="typo-button">{labels.moderators}</h4>
              <PeopleList people={event.moderators} />
            </section>
          )}
        </div>
      )}
      {event.projects.length > 0 && (
        <ul className={cn('flex flex-col gap-1 md:gap-2.5', !hasTextOrPeople && 'mt-8 md:mt-10')}>
          {event.projects.map((project) => (
            <li key={project.id} className="contents">
              <ProgramProjectCard
                project={project}
                contentTypeLabel={contentTypeLabels[project.contentType] ?? ''}
                genreLabels={project.genres.map((genre) => genreLabels[genre] ?? genre)}
                labels={{ description: labels.description, minutes: labels.minutes }}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
