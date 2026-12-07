import { PublicHeader } from '@/components/home/PublicHeader';
import { HeroSection } from '@/components/home/HeroSection';
import { ToolsShowcase } from '@/components/home/ToolsShowcase';
import { LearningSection } from '@/components/home/LearningSection';
import { ProLearningSection } from '@/components/home/ProLearningSection';
import { PracticeSection } from '@/components/home/PracticeSection';
import { ProjectsSection } from '@/components/home/ProjectsSection';
import { AiLearningSection } from '@/components/home/AiLearningSection';
import { ReferenceSection } from '@/components/home/ReferenceSection';
import { LanguagesSection } from '@/components/home/LanguagesSection';
import { BenefitsAndSteps } from '@/components/home/BenefitsAndSteps';
import { GettingStartedExample } from '@/components/home/GettingStartedExample';
import { PublicFooter } from '@/components/home/PublicFooter';

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100">
      <PublicHeader />
      <main className="flex-1">
        <HeroSection />
        <ToolsShowcase />
        <LearningSection />
        <ProLearningSection />
        <PracticeSection />
        <ProjectsSection />
        <AiLearningSection />
        <ReferenceSection />
        <LanguagesSection />
        <BenefitsAndSteps />
        <GettingStartedExample />
      </main>
      <PublicFooter />
    </div>
  );
}
