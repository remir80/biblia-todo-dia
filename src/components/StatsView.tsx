import {PlanDefinition} from '../data/plans';

interface StatsViewProps {
  plan: PlanDefinition;
  completedDaysCount: number;
  pendingDaysCount: number;
  completionPercent: number;
}

export function StatsView({
  plan,
  completedDaysCount,
  pendingDaysCount,
  completionPercent,
}: StatsViewProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(completionPercent)));

  return (
    <div className="max-w-md lg:max-w-3xl mx-auto px-5 lg:px-8 pt-safe pb-12 lg:pt-8">
      <header className="pt-3 lg:pt-0 pb-6">
        <h1 className="font-editorial text-[38px] lg:text-[46px] font-semibold leading-none text-[#013446]">
          Estatísticas
        </h1>
        <p className="mt-2 text-[15px] text-[#4D6D79]">
          Acompanhamento simples do plano {plan.name}.
        </p>
      </header>

      <section className="surface-card rounded-[28px] p-7 lg:p-10 space-y-8">
        {/* Completion percentage */}
        <div className="text-center">
          <p className="text-sm font-medium text-[#5E7B86]">Percentual concluído</p>
          <p className="font-editorial text-[68px] lg:text-[84px] font-semibold leading-none text-[#013446] mt-2 tabular-nums">
            {clamped}%
          </p>
        </div>

        {/* Clean progress bar */}
        <div className="space-y-2.5">
          <div
            className="h-4 w-full rounded-full bg-[#DFE7EA] overflow-hidden"
            role="progressbar"
            aria-valuenow={clamped}
            aria-valuemin={0}
            aria-valuemax={100}
            aria-label={`${clamped}% do plano concluído`}
          >
            <div
              className="h-full rounded-full transition-all duration-500 ease-out"
              style={{
                width: `${clamped}%`,
                background: 'linear-gradient(90deg, #80A2AA 0%, #013446 100%)',
              }}
            />
          </div>
          <p className="text-center text-xs text-[#5E7B86] tabular-nums">
            {completedDaysCount} de {plan.totalDays} dias do plano
          </p>
        </div>

        {/* Simple two-metric row: Dias lidos & Dias pendentes */}
        <div className="pt-6 border-t border-[#DFE7EA] grid grid-cols-2 divide-x divide-[#DFE7EA] text-center">
          <div className="px-4">
            <p className="text-[36px] lg:text-[42px] font-semibold leading-none text-[#013446] tabular-nums">
              {completedDaysCount}
            </p>
            <p className="mt-2 text-sm font-medium text-[#4D6D79]">
              {completedDaysCount === 1 ? 'Dia lido' : 'Dias lidos'}
            </p>
          </div>
          <div className="px-4">
            <p className="text-[36px] lg:text-[42px] font-semibold leading-none text-[#4A727B] tabular-nums">
              {pendingDaysCount}
            </p>
            <p className="mt-2 text-sm font-medium text-[#4D6D79]">
              {pendingDaysCount === 1 ? 'Dia pendente' : 'Dias pendentes'}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
