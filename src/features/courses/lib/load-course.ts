import { getCourse, getCourseGroups, getHomeImages, getLanguages, getTeachers } from '@/lib/data';

import type { CourseViewData } from '../components/CourseView';

/** Everything the course page needs (overlay and full page share it). */
export async function loadCourse(slug: string): Promise<CourseViewData | null> {
  const course = await getCourse(slug);
  if (!course) return null;
  const [groups, teachers, languages, images] = await Promise.all([
    getCourseGroups(course.languageId),
    getTeachers(),
    getLanguages(),
    getHomeImages(),
  ]);
  return { course, groups, teachers, languages, testImage: images.test };
}
