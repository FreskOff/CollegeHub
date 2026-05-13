'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  ScatterChart, Scatter, Cell,
} from 'recharts';
import { TrendingUp, BookOpen, Award, Flame, ChevronDown, ChevronRight, Sparkles } from 'lucide-react';
import Header from '@/components/layout/Header';
import { useAppStore } from '@/lib/store';
import { gpaHistory, subjectPerformance, scatterData, semesterGoals } from '@/lib/data';

/* ─── period data ─── */
const periodData = {
  semester: [
    { month: 'Янв', gpa: 2.95 }, { month: 'Фев', gpa: 3.10 }, { month: 'Мар', gpa: 3.25 },
    { month: 'Апр', gpa: 3.42 }, { month: 'Май', gpa: 3.55 }, { month: 'Июн', gpa: 3.78 },
  ],
  year: [
    { month: 'Сен', gpa: 2.70 }, { month: 'Окт', gpa: 2.85 }, { month: 'Ноя', gpa: 2.95 },
    { month: 'Дек', gpa: 3.05 }, { month: 'Янв', gpa: 2.95 }, { month: 'Фев', gpa: 3.10 },
    { month: 'Мар', gpa: 3.25 }, { month: 'Апр', gpa: 3.42 }, { month: 'Май', gpa: 3.55 }, { month: 'Июн', gpa: 3.78 },
  ],
  all: [
    { month: '2022', gpa: 2.40 }, { month: '2023 I', gpa: 2.70 }, { month: '2023 II', gpa: 3.05 },
    { month: '2024 I', gpa: 3.42 }, { month: '2024 II', gpa: 3.78 },
  ],
};

const periodLabels = { semester: 'За семестр', year: 'За год', all: 'За всё время' };
type Period = keyof typeof periodData;

const riskItems = [
  { name: 'Алгоритмы',    desc: 'Низкие оценки за тесты',   color: '#EF4444' },
  { name: 'Базы данных',  desc: 'Пропущенные задания',       color: '#F97316' },
];

const insights = [
  { icon: '📈', text: 'Вы на 18% выше среднего по курсу.',     sub: 'Продолжайте в том же духе!' },
  { icon: '⏰', text: 'Лучшее время для учёбы: 10:00 – 13:00', sub: 'В это время ваша продуктивность выше на 24%.' },
  { icon: '📚', text: 'Попробуйте больше практики по Алгоритмам.', sub: 'Дополнительные задачи могут повысить результат.' },
];

export default function AnalyticsPage() {
  const { addToast } = useAppStore();
  const router = useRouter();
  const [period, setPeriod] = useState<Period>('semester');
  const [periodOpen, setPeriodOpen] = useState(false);
  const chartData = periodData[period];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Header title="Аналитика" subtitle="Глубокий анализ успеваемости и персональные инсайты" />

      <div className="flex-1 overflow-y-auto p-6">
        {/* Top stats */}
        <div className="grid grid-cols-5 gap-4 mb-6">
          {[
            { icon: <TrendingUp size={18} className="text-blue-500" />,  label: 'Средний балл (GPA)',  value: '3.78', sub: '/ 4.0',  trend: '+0.24 с прошлого семестра', trendColor: 'text-green-500', bg: 'bg-blue-50'   },
            { icon: <BookOpen size={18} className="text-purple-500" />,  label: 'Прогресс обучения',  value: '78%',  sub: '',       trend: '+6% к цели семестра',        trendColor: 'text-green-500', bg: 'bg-purple-50' },
            { icon: <Award size={18} className="text-cyan-500" />,       label: 'Процентиль',         value: '82-й', sub: '',       trend: 'Выше среднего',              trendColor: 'text-green-500', bg: 'bg-cyan-50'   },
            { icon: <BookOpen size={18} className="text-orange-500" />,  label: 'Кредиты завершено',  value: '24',   sub: '/ 30',   trend: '80% от плана',               trendColor: 'text-blue-500',  bg: 'bg-orange-50' },
            { icon: <Flame size={18} className="text-red-500" />,        label: 'Текущая серия',      value: '12',   sub: 'дней',   trend: 'Активной учёбы',             trendColor: 'text-orange-500',bg: 'bg-red-50'    },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-xl p-4 shadow-sm">
              <div className={`w-8 h-8 ${s.bg} rounded-lg flex items-center justify-center mb-2`}>{s.icon}</div>
              <p className="text-xs text-gray-400 mb-1">{s.label}</p>
              <div className="flex items-baseline gap-1">
                <span className="text-2xl font-bold text-gray-900">{s.value}</span>
                {s.sub && <span className="text-sm text-gray-400">{s.sub}</span>}
              </div>
              <p className={`text-xs mt-1 ${s.trendColor}`}>{s.trend}</p>
            </div>
          ))}
        </div>

        {/* Charts row 1 */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          {/* GPA chart with period selector */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 text-sm">Динамика среднего балла (GPA)</h3>
              <div className="relative">
                <button
                  onClick={() => setPeriodOpen((o) => !o)}
                  className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50"
                >
                  {periodLabels[period]} <ChevronDown size={11} />
                </button>
                {periodOpen && (
                  <div className="absolute right-0 top-8 bg-white border border-gray-100 rounded-xl shadow-lg z-10 overflow-hidden w-36">
                    {(Object.keys(periodLabels) as Period[]).map((p) => (
                      <button
                        key={p}
                        onClick={() => { setPeriod(p); setPeriodOpen(false); }}
                        className={`w-full text-left px-3 py-2 text-xs hover:bg-gray-50 transition-colors ${period === p ? 'text-blue-600 font-semibold' : 'text-gray-700'}`}
                      >
                        {periodLabels[p]}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <ResponsiveContainer width="100%" height={180}>
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="month" tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis domain={[2.0, 4.0]} tick={{ fontSize: 11, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 12 }}
                  formatter={(v) => [typeof v === 'number' ? v.toFixed(2) : v, 'GPA']}
                />
                <Line type="monotone" dataKey="gpa" stroke="#3B82F6" strokeWidth={2.5} dot={{ fill: '#3B82F6', r: 4, strokeWidth: 0 }} activeDot={{ r: 6, fill: '#3B82F6' }} />
              </LineChart>
            </ResponsiveContainer>
            <p className="text-xs text-green-500 font-medium mt-2">Вы стабильно улучшаете свой результат 🎉</p>
            <button onClick={() => addToast('Детальный отчёт откроется скоро', 'info')} className="text-xs text-blue-500 hover:text-blue-600">Подробнее</button>
          </div>

          {/* Subject performance */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-bold text-gray-900 text-sm">Успеваемость по предметам</h3>
              <button onClick={() => addToast('Режим сравнения откроется скоро', 'info')} className="flex items-center gap-1 text-xs text-gray-500 border border-gray-200 rounded-lg px-2.5 py-1.5 hover:bg-gray-50">
                Сравнить <ChevronDown size={11} />
              </button>
            </div>
            <div className="space-y-3">
              {subjectPerformance.map((s) => (
                <div key={s.name} className="flex items-center gap-3">
                  <span className="text-xs text-gray-600 w-24 shrink-0">{s.name}</span>
                  <div className="flex-1 h-2.5 bg-gray-100 rounded-full">
                    <div className="h-2.5 rounded-full transition-all duration-700" style={{ width: `${s.value}%`, backgroundColor: s.color }} />
                  </div>
                  <span className="text-xs font-semibold text-gray-700 w-8 text-right">{s.value}%</span>
                </div>
              ))}
            </div>
          </div>

          {/* Scatter */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 text-sm mb-1">Связь посещаемости и оценок</h3>
            <div className="flex items-center gap-4 mb-3 text-xs text-gray-400">
              <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-blue-500" /> Ваши данные</div>
              <div className="flex items-center gap-1"><div className="w-8 h-0.5 bg-purple-400" /> Тренд</div>
            </div>
            <ResponsiveContainer width="100%" height={170}>
              <ScatterChart margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="attendance" name="Посещаемость" tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <YAxis dataKey="gpa" name="GPA" domain={[1, 4.2]} tick={{ fontSize: 10, fill: '#94A3B8' }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 20px rgba(0,0,0,0.1)', fontSize: 11 }}
                  formatter={(v, name) => [typeof v === 'number' ? v.toFixed(2) : v, name === 'gpa' ? 'GPA' : 'Посещаемость']}
                />
                <Scatter data={scatterData} name="Данные">
                  {scatterData.map((entry, i) => (
                    <Cell key={i} fill={entry.isUser ? '#3B82F6' : '#CBD5E1'} opacity={entry.isUser ? 1 : 0.7} />
                  ))}
                </Scatter>
              </ScatterChart>
            </ResponsiveContainer>
            <div className="bg-green-50 rounded-xl px-3 py-2 mt-2">
              <p className="text-xs text-green-700 font-medium">✓ Высокая посещаемость положительно влияет на ваши оценки</p>
            </div>
          </div>
        </div>

        {/* Charts row 2 */}
        <div className="grid grid-cols-3 gap-4 mb-5">
          {/* Risks */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 text-sm">Риски и зоны внимания</h3>
              <button onClick={() => addToast('Детальный анализ откроется скоро', 'info')} className="text-xs text-blue-500 hover:text-blue-600">Подробнее</button>
            </div>
            <div className="flex items-center gap-4">
              <div className="relative w-24 h-24 shrink-0">
                <svg width={96} height={96} viewBox="0 0 96 96">
                  <circle cx={48} cy={48} r={36} fill="none" stroke="#F1F5F9" strokeWidth={12} />
                  <circle cx={48} cy={48} r={36} fill="none" stroke="#EF4444" strokeWidth={12} strokeDasharray={`${(2/6)*2*Math.PI*36} ${(4/6)*2*Math.PI*36}`} strokeLinecap="round" transform="rotate(-90 48 48)" />
                  <circle cx={48} cy={48} r={36} fill="none" stroke="#F97316" strokeWidth={12} strokeDasharray={`${(2/6)*2*Math.PI*36} ${(4/6)*2*Math.PI*36}`} strokeLinecap="round" transform={`rotate(${-90+120} 48 48)`} />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-2xl font-bold text-gray-900">2</span>
                  <span className="text-xs text-gray-400">риска</span>
                </div>
              </div>
              <div className="space-y-2.5 flex-1">
                {riskItems.map((r) => (
                  <div key={r.name} className="flex items-start gap-2">
                    <div className="w-2 h-2 rounded-full mt-1.5 shrink-0" style={{ backgroundColor: r.color }} />
                    <div>
                      <p className="text-xs font-semibold text-gray-800">{r.name}</p>
                      <p className="text-xs text-gray-400">{r.desc}</p>
                    </div>
                    <button
                      onClick={() => router.push('/subjects')}
                      className="text-xs text-blue-500 ml-auto shrink-0 hover:text-blue-600"
                    >
                      Посмотреть
                    </button>
                  </div>
                ))}
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-400 shrink-0" />
                  <p className="text-xs text-green-600 font-medium">Отлично! Сроки сдачи в порядке</p>
                </div>
              </div>
            </div>
          </div>

          {/* Goals */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 text-sm">Прогресс по целям</h3>
              <button onClick={() => router.push('/profile')} className="text-xs text-blue-500 hover:text-blue-600">Настроить</button>
            </div>
            <div className="space-y-4">
              {semesterGoals.map((goal) => (
                <div key={goal.id}>
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span>{goal.icon}</span>
                      <span className="text-xs font-medium text-gray-700">{goal.title}</span>
                    </div>
                    <span className="text-xs font-bold text-gray-900">{goal.current} / {goal.target}{goal.unit}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full">
                    <div className="h-2 rounded-full transition-all duration-700" style={{ width: `${goal.current}%`, backgroundColor: goal.color }} />
                  </div>
                  <p className="text-xs text-gray-400 mt-0.5 text-right">{goal.current}%</p>
                </div>
              ))}
            </div>
          </div>

          {/* Insights */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 text-sm">Инсайты и рекомендации</h3>
              <div className="flex items-center gap-1 text-xs text-blue-500">
                <Sparkles size={12} /> AI
              </div>
            </div>
            <div className="space-y-3">
              {insights.map((ins, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <span className="text-base mt-0.5">{ins.icon}</span>
                  <div>
                    <p className="text-xs font-semibold text-gray-800">{ins.text}</p>
                    <p className="text-xs text-gray-400">{ins.sub}</p>
                  </div>
                </div>
              ))}
            </div>
            <button onClick={() => addToast('Все рекомендации откроются скоро', 'info')} className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1 mt-3">
              Все рекомендации <ChevronRight size={11} />
            </button>
          </div>
        </div>

        {/* Week plan */}
        <div className="bg-white rounded-2xl p-5 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-bold text-gray-900 text-sm">План на неделю <span className="text-gray-400 font-normal">(рекомендуется)</span></h3>
            <button
              onClick={() => router.push('/tasks')}
              className="flex items-center gap-1.5 text-xs text-blue-500 border border-blue-200 rounded-lg px-3 py-1.5 hover:bg-blue-50 transition-colors"
            >
              Открыть планировщик <ChevronRight size={11} />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-4">
            {[
              { icon: '📅', label: '4 задания',  sub: 'К выполнению'  },
              { icon: '⏱',  label: '6 ч 30 м',  sub: 'Время учёбы'   },
              { icon: '✅', label: '2 теста',    sub: 'Запланировано'  },
              { icon: '🎯', label: 'Алгоритмы',  sub: 'Фокус недели'  },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                <span className="text-xl">{item.icon}</span>
                <div>
                  <p className="text-sm font-bold text-gray-900">{item.label}</p>
                  <p className="text-xs text-gray-400">{item.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
