import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { BarChart3, Radar as RadarIcon } from 'lucide-react';
import { TECH_CATEGORIES } from '../data/portfolioData';
import {
  buildDomainRadarSeries,
  filterAndSortSkills,
  flattenTechSkills,
  type SkillCategoryFilter,
  type SkillMatrixEntry,
  type SkillSortMode,
} from '../utils/skillMatrix';

interface SkillProficiencyMatrixProps {
  selectedTech: string | null;
  onSelectTech: (tech: string | null) => void;
}

const FILTER_OPTIONS: SkillCategoryFilter[] = [
  'All',
  ...TECH_CATEGORIES.map((c) => c.label),
];

function getBarColor(entry: SkillMatrixEntry, isSelected: boolean): string {
  if (isSelected) return '#98C379';
  if (entry.tier === 'Expert') return '#61AFEF';
  if (entry.tier === 'Advanced') return '#56B6C2';
  return '#7D8590';
}

interface CustomBarTooltipProps {
  active?: boolean;
  payload?: { payload: SkillMatrixEntry }[];
}

function BarTooltip({ active, payload }: CustomBarTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const item = payload[0].payload;
  return (
    <div className="border border-[#61AFEF] bg-[#0D1117]/95 px-3.5 py-2.5 font-mono text-xs shadow-lg">
      <div className="flex items-center justify-between gap-4">
        <span className="font-bold text-[#E6EDF3]">{item.name}</span>
        <span className="font-bold tabular-nums text-[#61AFEF]">{item.proficiency}%</span>
      </div>
      <p className="mt-1 text-[11px] text-[#98C379]">
        {item.tier} · {item.years}
      </p>
      <p className="mt-0.5 text-[10px] text-[#8B949E]">{item.category}</p>
      <p className="mt-1.5 max-w-[220px] text-[11px] leading-snug text-[#D1D9E4]">{item.role}</p>
      <p className="mt-1.5 text-[10px] text-[#56B6C2]">Click bar to filter projects</p>
    </div>
  );
}

interface CustomRadarTooltipProps {
  active?: boolean;
  payload?: { payload: { domain: string; score: number; peak: number; count: number } }[];
}

function RadarTooltip({ active, payload }: CustomRadarTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const d = payload[0].payload;
  return (
    <div className="border border-[#61AFEF] bg-[#0D1117]/95 px-3.5 py-2.5 font-mono text-xs shadow-lg">
      <p className="font-bold text-[#E6EDF3]">{d.domain}</p>
      <p className="mt-1 text-[11px] text-[#61AFEF]">
        avg: <span className="font-bold tabular-nums">{d.score}%</span>
      </p>
      <p className="text-[11px] text-[#98C379]">
        peak: <span className="font-bold tabular-nums">{d.peak}%</span>
      </p>
      <p className="mt-0.5 text-[10px] text-[#8B949E]">{d.count} frameworks mapped</p>
    </div>
  );
}

export function SkillProficiencyMatrix({
  selectedTech,
  onSelectTech,
}: SkillProficiencyMatrixProps) {
  const [viewMode, setViewMode] = useState<'bar' | 'radar'>('bar');
  const [categoryFilter, setCategoryFilter] = useState<SkillCategoryFilter>('All');
  const [sortMode, setSortMode] = useState<SkillSortMode>('proficiency');

  const allSkills = useMemo(() => flattenTechSkills(TECH_CATEGORIES), []);
  const filteredSkills = useMemo(
    () => filterAndSortSkills(allSkills, categoryFilter, sortMode),
    [allSkills, categoryFilter, sortMode]
  );
  const radarData = useMemo(() => buildDomainRadarSeries(allSkills), [allSkills]);

  const barChartHeight = Math.max(260, filteredSkills.length * 30 + 36);
  const avgProficiency = useMemo(() => {
    if (filteredSkills.length === 0) return 0;
    return Math.round(
      filteredSkills.reduce((acc, s) => acc + s.proficiency, 0) / filteredSkills.length
    );
  }, [filteredSkills]);

  return (
    <div className="mt-10 border border-[#263040] bg-[#11161F]">
      {/* Terminal Window Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263040] bg-[#161B22] px-4 py-2.5 font-mono text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[#4ADE80]">[ OK ]</span>
          <span className="text-[#61AFEF]">skill_matrix.py</span>
          <span className="hidden text-[#8B949E] sm:inline">
            · {filteredSkills.length} frameworks · avg {avgProficiency}%
          </span>
        </div>

        <div className="flex items-center gap-1.5" role="group" aria-label="Chart view mode">
          <button
            type="button"
            onClick={() => setViewMode('bar')}
            aria-pressed={viewMode === 'bar'}
            className={`inline-flex min-h-[34px] touch-manipulation items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              viewMode === 'bar'
                ? 'bg-[#61AFEF] text-[#0D1117]'
                : 'border border-[#263040] bg-[#0D1117] text-[#9CA3AF] hover:border-[#61AFEF] hover:text-[#E6EDF3]'
            }`}
          >
            <BarChart3 className="h-3.5 w-3.5" />
            bars
          </button>
          <button
            type="button"
            onClick={() => setViewMode('radar')}
            aria-pressed={viewMode === 'radar'}
            className={`inline-flex min-h-[34px] touch-manipulation items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold transition-colors ${
              viewMode === 'radar'
                ? 'bg-[#61AFEF] text-[#0D1117]'
                : 'border border-[#263040] bg-[#0D1117] text-[#9CA3AF] hover:border-[#61AFEF] hover:text-[#E6EDF3]'
            }`}
          >
            <RadarIcon className="h-3.5 w-3.5" />
            radar
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#263040] bg-[#0D1117]/60 px-4 py-2.5">
        <div
          className="flex flex-wrap items-center gap-1.5"
          role="group"
          aria-label="Filter proficiency matrix by domain"
        >
          {FILTER_OPTIONS.map((option) => {
            const active = categoryFilter === option;
            return (
              <button
                key={option}
                type="button"
                disabled={viewMode === 'radar'}
                onClick={() => setCategoryFilter(option)}
                aria-pressed={active}
                className={`min-h-[34px] touch-manipulation whitespace-nowrap px-2.5 py-1 font-mono text-[11px] transition-colors disabled:opacity-45 ${
                  active && viewMode === 'bar'
                    ? 'bg-[#61AFEF] font-bold text-[#0D1117]'
                    : 'border border-[#263040] bg-[#11161F] text-[#9CA3AF] hover:border-[#61AFEF] hover:text-[#E6EDF3]'
                }`}
              >
                {option}
              </button>
            );
          })}
        </div>

        {viewMode === 'bar' && (
          <div className="flex items-center gap-1.5 font-mono text-[11px]" role="group" aria-label="Sort frameworks">
            <span className="text-[#8B949E]">sort:</span>
            <button
              type="button"
              onClick={() => setSortMode('proficiency')}
              aria-pressed={sortMode === 'proficiency'}
              className={`min-h-[32px] touch-manipulation px-2 py-1 transition-colors ${
                sortMode === 'proficiency'
                  ? 'border border-[#61AFEF] bg-[#61AFEF]/15 text-[#61AFEF]'
                  : 'border border-[#263040] text-[#9CA3AF] hover:text-[#E6EDF3]'
              }`}
            >
              level
            </button>
            <button
              type="button"
              onClick={() => setSortMode('name')}
              aria-pressed={sortMode === 'name'}
              className={`min-h-[32px] touch-manipulation px-2 py-1 transition-colors ${
                sortMode === 'name'
                  ? 'border border-[#61AFEF] bg-[#61AFEF]/15 text-[#61AFEF]'
                  : 'border border-[#263040] text-[#9CA3AF] hover:text-[#E6EDF3]'
              }`}
            >
              name
            </button>
          </div>
        )}
      </div>

      {/* Chart Area */}
      <div className="p-4 sm:p-6">
        {viewMode === 'bar' ? (
          <div className="w-full min-w-0" style={{ height: `${barChartHeight}px` }}>
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <BarChart
                data={filteredSkills}
                layout="vertical"
                margin={{ top: 4, right: 24, left: 8, bottom: 4 }}
              >
                <CartesianGrid stroke="#263040" strokeDasharray="3 3" horizontal={false} />
                <XAxis
                  type="number"
                  domain={[0, 100]}
                  ticks={[0, 25, 50, 75, 100]}
                  tickFormatter={(v) => `${v}%`}
                  stroke="#8B949E"
                  tick={{ fill: '#8B949E', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                />
                <YAxis
                  type="category"
                  dataKey="name"
                  width={126}
                  stroke="#8B949E"
                  tick={{ fill: '#E6EDF3', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                />
                <Tooltip
                  content={<BarTooltip />}
                  cursor={{ fill: 'rgba(97, 175, 239, 0.08)' }}
                />
                <Bar
                  dataKey="proficiency"
                  barSize={16}
                  radius={[0, 2, 2, 0]}
                  isAnimationActive={false}
                  onClick={(barData) => {
                    const name = (barData as { name?: string })?.name;
                    if (name) {
                      onSelectTech(selectedTech === name ? null : name);
                    }
                  }}
                  className="cursor-pointer"
                >
                  {filteredSkills.map((entry) => (
                    <Cell
                      key={entry.name}
                      fill={getBarColor(entry, selectedTech === entry.name)}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        ) : (
          <div className="h-[340px] w-full min-w-0 sm:h-[380px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0}>
              <RadarChart data={radarData} cx="50%" cy="50%" outerRadius="72%">
                <PolarGrid stroke="#263040" />
                <PolarAngleAxis
                  dataKey="domain"
                  tick={{ fill: '#E6EDF3', fontSize: 11, fontFamily: 'JetBrains Mono, monospace' }}
                />
                <PolarRadiusAxis
                  angle={30}
                  domain={[0, 100]}
                  tickCount={5}
                  tick={{ fill: '#8B949E', fontSize: 10, fontFamily: 'JetBrains Mono, monospace' }}
                />
                <Tooltip content={<RadarTooltip />} />
                <Radar
                  name="Average"
                  dataKey="score"
                  stroke="#61AFEF"
                  strokeWidth={2}
                  fill="#61AFEF"
                  fillOpacity={0.28}
                  dot={{ r: 3, fill: '#61AFEF', stroke: '#0D1117', strokeWidth: 1 }}
                  isAnimationActive={false}
                />
                <Radar
                  name="Peak"
                  dataKey="peak"
                  stroke="#98C379"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  fill="#98C379"
                  fillOpacity={0.08}
                  dot={{ r: 2.5, fill: '#98C379', stroke: '#0D1117', strokeWidth: 1 }}
                  isAnimationActive={false}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}

        {/* Legend Footer */}
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#263040] pt-3 font-mono text-[11px] text-[#8B949E]">
          {viewMode === 'bar' ? (
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-[#61AFEF]" aria-hidden="true" />
                Expert (90%+)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-[#56B6C2]" aria-hidden="true" />
                Advanced (82–89%)
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 bg-[#7D8590]" aria-hidden="true" />
                Proficient (&lt;82%)
              </span>
              {selectedTech && (
                <span className="inline-flex items-center gap-1.5 text-[#98C379]">
                  <span className="h-2.5 w-2.5 bg-[#98C379]" aria-hidden="true" />
                  Selected: {selectedTech}
                </span>
              )}
            </div>
          ) : (
            <div className="flex flex-wrap items-center gap-4">
              <span className="inline-flex items-center gap-1.5 text-[#61AFEF]">
                <span className="h-2.5 w-2.5 bg-[#61AFEF]" aria-hidden="true" />
                Domain Average
              </span>
              <span className="inline-flex items-center gap-1.5 text-[#98C379]">
                <span className="h-2.5 w-2.5 border border-dashed border-[#98C379]" aria-hidden="true" />
                Peak Framework
              </span>
            </div>
          )}
          <span className="text-[10px]">
            {viewMode === 'bar' ? 'hover for details · click bar to filter' : 'hover axis to inspect domain'}
          </span>
        </div>
      </div>
    </div>
  );
}
