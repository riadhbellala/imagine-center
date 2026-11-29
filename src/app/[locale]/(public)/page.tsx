import { BookingSection } from '@/features/marketing/components/BookingSection';
import { HeroSection } from '@/features/marketing/components/hero/HeroSection';
import { LanguagesCatalogSection } from '@/features/marketing/components/LanguagesCatalogSection';
import { PlacementTestBand } from '@/features/marketing/components/PlacementTestBand';
import { PolesSection } from '@/features/marketing/components/PolesSection';
import { StudyAbroadSection } from '@/features/marketing/components/StudyAbroadSection';
import { WhyImagineSection } from '@/features/marketing/components/WhyImagineSection';
import {
  getBranches,
  getDestinations,
  getHomeImages,
  getHomeStats,
  getLanguages,
  getStudyAbroadSteps,
} from '@/lib/data';

export default async function HomePage() {
  const [images, stats, languages, destinations, steps, branches] = await Promise.all([
    getHomeImages(),
    getHomeStats(),
    getLanguages(),
    getDestinations(),
    getStudyAbroadSteps(),
    getBranches(),
  ]);

  return (
    <>
      <HeroSection photo={images.hero} students={images.heroStudents} />
      <PolesSection
        languages={languages}
        destinations={destinations}
        languagesImage={images.poleLanguages}
        abroadImage={images.poleAbroad}
        stats={stats}
      />
      <LanguagesCatalogSection languages={languages} />
      <StudyAbroadSection
        destinations={destinations}
        steps={steps}
        branch={branches.find((branch) => branch.id === 'studyAbroad')}
      />
      <WhyImagineSection
        instagram={stats.find((stat) => stat.id === 'instagram')}
        groupImage={images.whyGroup}
        teacherImage={images.whyTeacher}
      />
      <PlacementTestBand image={images.test} />
      <BookingSection branches={branches} />
    </>
  );
}
