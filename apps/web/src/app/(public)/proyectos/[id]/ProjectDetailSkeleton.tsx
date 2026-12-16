import { Container } from '@/components/layout/Container';

export function ProjectDetailSkeleton() {
  return (
    <div aria-busy="true" aria-label="Cargando proyecto">
      <div className="bg-hero pt-8 pb-11">
        <Container>
          <div className="h-5 w-64 animate-pulse rounded bg-white/20" />
          <div className="mt-7 h-9 w-72 animate-pulse rounded-full bg-white/20" />
          <div className="mt-5 h-14 w-3/4 animate-pulse rounded bg-white/20" />
        </Container>
      </div>
      <Container className="flex flex-wrap items-start gap-12 pt-12 pb-18">
        <div className="min-w-0 flex-[1_1_620px] space-y-6">
          <div className="h-[440px] animate-pulse rounded-card bg-brand-tint" />
          <div className="h-6 w-40 animate-pulse rounded bg-brand-tint" />
          <div className="h-32 animate-pulse rounded bg-brand-tint" />
        </div>
        <div className="w-full space-y-5 lg:w-[380px]">
          <div className="h-48 animate-pulse rounded-card bg-brand-tint" />
          <div className="h-40 animate-pulse rounded-card bg-brand-tint" />
        </div>
      </Container>
    </div>
  );
}