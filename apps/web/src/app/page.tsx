import { PublicHeader } from '@/components/home/PublicHeader';
import { HeroSection } from '@/components/home/HeroSection';
import { ToolsShowcase } from '@/components/home/ToolsShowcase';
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
        <LanguagesSection />
        <BenefitsAndSteps />
        <GettingStartedExample />
      </main>
      <PublicFooter />
    </div>
  );
}
