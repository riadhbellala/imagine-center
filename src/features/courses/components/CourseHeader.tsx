import { ViewTransition } from 'react';
import Image from 'next/image';

import { FlagCircle } from '@/components/shared/FlagCircle';
import type { CourseInfo } from '@/lib/types';

import { CourseActions } from './CourseActions';
import { CourseBackButton } from './CourseBackButton';
import { SkylineArt } from './SkylineArt';

interface CourseHeaderProps {
  course: CourseInfo;
  labels: {
    back: string;
    name: string;
    light: string;
    intro: string;
    seeGroups: string;
    test: string;
    landmarkAlt: string;
  };
}

/**
 * The expanded card: the same deep-blue poster (skyline, grain, landmark), now page-wide, with
 * the landmark rising above the top edge. Target of the shared-element morph.
 */
export function CourseHeader({ course, labels }: CourseHeaderProps) {
  const { program } = course;
  return (
    <ViewTransition name={`course-card-${course.languageId}`} share="morph" default="none">
      <header
        data-course-header
        className="relative mt-16 rounded-sheet tile-deep text-surface md:mt-24"
      >
        <div className="absolute inset-0 overflow-hidden rounded-sheet">
          <SkylineArt
            city={program.skyline}
            className="absolute inset-x-0 bottom-[10%] h-[30%] w-full text-surface/[0.1]"
          />
          <div className="absolute inset-0 grain" />
        </div>

        {program.landmark ? (
          <ViewTransition
            name={`course-landmark-${course.languageId}`}
            share="morph"
            default="none"
          >
            <div className="pointer-events-none absolute end-[4%] -top-[14%] bottom-0 w-[38%] max-md:hidden">
              <span className="absolute start-1/2 bottom-[-1%] h-[4%] w-[60%] -translate-x-1/2 rounded-pill bg-ink-900/40 blur-md rtl:translate-x-1/2" />
              <Image
                src={program.landmark.src}
                alt={labels.landmarkAlt}
                fill
                priority
                sizes="(min-width: 768px) 38vw, 0px"
                className="object-contain object-bottom"
              />
            </div>
          </ViewTransition>
        ) : null}

        <div className="relative flex min-h-[30rem] flex-col gap-10 p-6 md:p-10 xl:p-16">
          <div className="flex items-center justify-between gap-4">
            <CourseBackButton label={labels.back} />
            <ViewTransition name={`course-flags-${course.languageId}`} share="morph" default="none">
              <span className="flex">
                {program.countryCodes.map((code) => (
                  <FlagCircle key={code} code={code} className="-ms-2 size-9 first:ms-0" />
                ))}
              </span>
            </ViewTransition>
          </div>
          <div className="mt-auto flex max-w-2xl flex-col gap-5 md:max-w-[58%]">
            <ViewTransition name={`course-title-${course.languageId}`} share="morph" default="none">
              <h1
                data-course-title
                tabIndex={-1}
                className="text-[clamp(3rem,8vw,7rem)] leading-[0.86] font-semibold tracking-[-0.04em] uppercase outline-none rtl:font-bold rtl:tracking-normal"
              >
                {labels.name}
                <span className="block font-normal text-surface/65 normal-case rtl:font-light">
                  {labels.light}
                </span>
              </h1>
            </ViewTransition>
            <p className="font-accent-italic text-h3 text-sky" lang={undefined}>
              {program.nativeName}
            </p>
            <p className="max-w-[46ch] text-body-lg text-surface/75">{labels.intro}</p>
            <CourseActions seeGroups={labels.seeGroups} test={labels.test} />
          </div>
          {program.landmark ? (
            <div className="relative -mb-6 h-56 md:hidden">
              <Image
                src={program.landmark.src}
                alt=""
                fill
                sizes="60vw"
                className="object-contain object-bottom"
              />
            </div>
          ) : null}
        </div>
      </header>
    </ViewTransition>
  );
}
