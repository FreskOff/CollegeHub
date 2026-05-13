'use client';

import { motion } from 'framer-motion';
import {
  TrendingUp, CheckCircle2, BookOpen, Clock,
  AlertTriangle, ChevronRight, Calendar, Star,
  Target, Flame,
} from 'lucide-react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { subjects, tasks, semesterGoals } from '@/lib/data';
import { useAppStore } from '@/lib/store';
import MiniSparkline from '@/components/ui/MiniSparkline';

const TODAY = '2024-05-13';
const WEEK_END = '2024-05-19';

const DAYS_RU = ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'];
const MONTHS_RU = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

const todayDate = new Date('2024-05-13');
const todayLabel = `${DAYS_RU[todayDate.getDay()]}, ${todayDate.getDate()} ${MONTHS_RU[todayDate.getMonth()]} 2024`;

const DAY_MAP: Record<string, string> = { Пн: '1', Вт: '2', Ср: '3', Чт: '4', Пт: '5' };
const todayDow = String(todayDate.getDay()); // 1 = Monday

const todaySchedule = subjects
  .flatMap(s => s.schedule.map(sl => ({ ...sl, subject: s })))
  .filter(sl => DAY_MAP[sl.day] === todayDow)
  .sort((a, b) => a.time.localeCompare(b.time));

const urgentTasks = tasks
  .filter(t => t.status !== 'submitted' && t.deadline <= WEEK_END)
  .sort((a, b) => a.deadline.localeCompare(b.deadline))
  .slice(0, 4);

const riskSubjects = subjects.filter(s => s.status === 'risk' || s.status === 'warning');

const avgGrade = Math.round(subjects.reduce((sum, s) => sum + s.grade, 0) / subjects.length);
const avgAttendance = Math.round(subjects.reduce((sum, s) => sum + s.attendance, 0) / subjects.length);
const submittedCount = tasks.filter(t => t.status === 'submitted').length;
const todayTasksCount = tasks.filter(
  t => t.status !== 'submitted' && t.deadline === TODAY
).length;

const gpaSparkline = [72, 75, 78, 74, 80, 82, 84, 81, 84, 86];
const weeklyActivity = [3, 5, 4, 6, 5, 4, 7];

const card = {
  hidden: { opacity: 0, y: 16 },
  show: (i: number) => ({ opacity: 1, y: 0, transition: { delay: i * 0.06, duration: 0.35 } }),
};

function DeadlineBadge({ deadline }: { deadline: string }) {
  if (deadline === TODAY)
    return <span className="text-xs font-semibold text-red-600 bg-red-50 px-2 py-0.5 rounded-full">Сегодня</span>;
  if (deadline === '2024-05-14')
    return <span className="text-xs font-semibold text-orange-600 bg-orange-50 px-2 py-0.5 rounded-full">Завтра</span>;
  const d = new Date(deadline);
  return <span className="text-xs text-slate-500">{d.getDate()} {MONTHS_RU[d.getMonth()]}</span>;
}

export default function HomePage() {
  const router = useRouter();
  const { tasks: storeTasks } = useAppStore();

  const liveUrgent = storeTasks
    .filter(t => t.status !== 'submitted' && t.deadline <= WEEK_END)
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 4);

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* Hero header */}
      <div className="bg-white border-b border-slate-200 px-8 py-6">
        <div className="flex items-start justify-between">
          <div>
            <motion.p
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              className="text-sm text-slate-500 mb-1"
            >
              {todayLabel} · 2 курс
            </motion.p>
            <motion.h1
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.05 } }}
              className="text-2xl font-bold text-slate-900"
            >
              Привет, Алексей! 👋
            </motion.h1>
            <motion.p
              initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.1 } }}
              className="text-slate-500 mt-1 text-sm"
            >
              {liveUrgent.length > 0
                ? `У вас ${liveUrgent.length} задания на этой неделе`
                : 'Все задания выполнены — отличная работа!'}
            </motion.p>
          </div>
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1, transition: { delay: 0.1 } }}
            className="flex gap-2"
          >
            <Link href="/tasks"
              className="flex items-center gap-2 bg-blue-600 text-white text-sm font-medium px-4 py-2 rounded-xl hover:bg-blue-700 transition-colors"
            >
              <CheckCircle2 size={15} />
              Задания
            </Link>
            <Link href="/analytics"
              className="flex items-center gap-2 bg-slate-100 text-slate-700 text-sm font-medium px-4 py-2 rounded-xl hover:bg-slate-200 transition-colors"
            >
              <TrendingUp size={15} />
              Аналитика
            </Link>
          </motion.div>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-6">
        {/* Stats row */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          {[
            {
              icon: <TrendingUp size={18} className="text-blue-600" />,
              bg: 'bg-blue-50',
              label: 'Средний балл',
              value: `${avgGrade}%`,
              sub: '+6% к прошлому семестру',
              subColor: 'text-green-600',
              spark: gpaSparkline,
              sparkColor: '#3B82F6',
            },
            {
              icon: <Calendar size={18} className="text-violet-600" />,
              bg: 'bg-violet-50',
              label: 'Посещаемость',
              value: `${avgAttendance}%`,
              sub: 'Выше минимума',
              subColor: 'text-slate-500',
              spark: weeklyActivity,
              sparkColor: '#8B5CF6',
            },
            {
              icon: <Flame size={18} className="text-orange-600" />,
              bg: 'bg-orange-50',
              label: 'Срочных сегодня',
              value: String(todayTasksCount),
              sub: todayTasksCount > 0 ? 'Нужно сдать сегодня' : 'Всё сдано!',
              subColor: todayTasksCount > 0 ? 'text-red-500' : 'text-green-600',
              spark: null,
              sparkColor: '',
            },
            {
              icon: <CheckCircle2 size={18} className="text-green-600" />,
              bg: 'bg-green-50',
              label: 'Сдано за семестр',
              value: String(submittedCount),
              sub: `из ${tasks.length} заданий`,
              subColor: 'text-slate-500',
              spark: null,
              sparkColor: '',
            },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              custom={i} variants={card} initial="hidden" animate="show"
              className="bg-white rounded-2xl p-4 border border-slate-100 shadow-sm"
            >
              <div className="flex items-center justify-between mb-3">
                <div className={`w-8 h-8 rounded-xl ${s.bg} flex items-center justify-center`}>
                  {s.icon}
                </div>
                {s.spark && (
                  <MiniSparkline data={s.spark} color={s.sparkColor} width={60} height={28} />
                )}
              </div>
              <p className="text-xs text-slate-500 mb-1">{s.label}</p>
              <p className="text-2xl font-bold text-slate-900">{s.value}</p>
              <p className={`text-xs mt-0.5 ${s.subColor}`}>{s.sub}</p>
            </motion.div>
          ))}
        </div>

        <div className="grid grid-cols-3 gap-4 mb-4">
          {/* Today's schedule */}
          <motion.div
            custom={4} variants={card} initial="hidden" animate="show"
            className="col-span-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Calendar size={16} className="text-blue-600" />
                <h2 className="text-sm font-semibold text-slate-900">Расписание сегодня</h2>
              </div>
              <Link href="/attendance" className="text-xs text-blue-600 hover:underline">
                Все
              </Link>
            </div>
            {todaySchedule.length === 0 ? (
              <div className="text-center py-6">
                <Star size={28} className="text-slate-300 mx-auto mb-2" />
                <p className="text-sm text-slate-400">Занятий нет</p>
              </div>
            ) : (
              <div className="space-y-3">
                {todaySchedule.map((sl, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.2 + i * 0.07 } }}
                    className="flex items-center gap-3"
                  >
                    <div className="w-1 h-10 rounded-full flex-shrink-0"
                      style={{ backgroundColor: sl.subject.color }} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{sl.subject.name}</p>
                      <p className="text-xs text-slate-500">{sl.time} · {sl.room}</p>
                    </div>
                    <div className={`flex-shrink-0 w-8 h-8 rounded-xl ${sl.subject.iconBg} flex items-center justify-center text-xs font-bold ${sl.subject.iconColor}`}>
                      {sl.subject.iconLabel}
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </motion.div>

          {/* Urgent tasks */}
          <motion.div
            custom={5} variants={card} initial="hidden" animate="show"
            className="col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Clock size={16} className="text-orange-600" />
                <h2 className="text-sm font-semibold text-slate-900">Ближайшие дедлайны</h2>
              </div>
              <Link href="/tasks" className="text-xs text-blue-600 hover:underline">
                Все задания
              </Link>
            </div>
            {liveUrgent.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <CheckCircle2 size={32} className="text-green-400 mb-2" />
                <p className="text-sm text-slate-500">Нет срочных заданий на этой неделе</p>
              </div>
            ) : (
              <div className="space-y-2">
                {liveUrgent.map((task, i) => (
                  <motion.button
                    key={task.id}
                    initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0, transition: { delay: 0.25 + i * 0.07 } }}
                    onClick={() => router.push('/tasks')}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors text-left group"
                  >
                    <div className={`w-9 h-9 rounded-xl ${task.subjectIconBg} flex items-center justify-center text-xs font-bold ${task.subjectIconColor} flex-shrink-0`}>
                      {task.subjectIconLabel}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-slate-800 truncate">{task.title}</p>
                      <p className="text-xs text-slate-500">{task.subjectName}</p>
                    </div>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <DeadlineBadge deadline={task.deadline} />
                      <ChevronRight size={14} className="text-slate-300 group-hover:text-slate-500 transition-colors" />
                    </div>
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          {/* Risk subjects */}
          <motion.div
            custom={6} variants={card} initial="hidden" animate="show"
            className="col-span-2 bg-white rounded-2xl border border-slate-100 shadow-sm p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <AlertTriangle size={16} className="text-rose-500" />
                <h2 className="text-sm font-semibold text-slate-900">Требуют внимания</h2>
              </div>
              <Link href="/subjects" className="text-xs text-blue-600 hover:underline">
                Все предметы
              </Link>
            </div>
            {riskSubjects.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8">
                <Star size={32} className="text-green-400 mb-2" />
                <p className="text-sm text-slate-500">Всё под контролем!</p>
              </div>
            ) : (
              <div className="space-y-3">
                {riskSubjects.map((s, i) => (
                  <motion.button
                    key={s.id}
                    initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0, transition: { delay: 0.3 + i * 0.08 } }}
                    onClick={() => router.push('/subjects')}
                    className="w-full flex items-center gap-3 p-3 rounded-xl hover:bg-slate-50 transition-colors text-left group"
                  >
                    <div className={`w-9 h-9 rounded-xl ${s.iconBg} flex items-center justify-center text-xs font-bold ${s.iconColor} flex-shrink-0`}>
                      {s.iconLabel}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium text-slate-800">{s.name}</p>
                        <span className={`text-xs px-2 py-0.5 rounded-full ${s.status === 'risk' ? 'bg-red-50 text-red-600' : 'bg-orange-50 text-orange-600'}`}>
                          {s.status === 'risk' ? 'Риск' : 'Нужно подтянуть'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="flex-1 bg-slate-100 rounded-full h-1.5">
                          <div
                            className="h-1.5 rounded-full"
                            style={{ width: `${s.grade}%`, backgroundColor: s.color }}
                          />
                        </div>
                        <span className="text-xs text-slate-500 flex-shrink-0">{s.grade}%</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1 truncate">{s.recommendation}</p>
                    </div>
                    <ChevronRight size={14} className="text-slate-300 group-hover:text-slate-500 transition-colors flex-shrink-0" />
                  </motion.button>
                ))}
              </div>
            )}
          </motion.div>

          {/* Semester goals */}
          <motion.div
            custom={7} variants={card} initial="hidden" animate="show"
            className="col-span-1 bg-white rounded-2xl border border-slate-100 shadow-sm p-5"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Target size={16} className="text-violet-600" />
                <h2 className="text-sm font-semibold text-slate-900">Цели семестра</h2>
              </div>
              <Link href="/profile" className="text-xs text-blue-600 hover:underline">
                Изменить
              </Link>
            </div>
            <div className="space-y-4">
              {semesterGoals.map((g, i) => (
                <motion.div
                  key={g.id}
                  initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.35 + i * 0.08 } }}
                >
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">{g.icon}</span>
                      <p className="text-xs font-medium text-slate-700 leading-tight line-clamp-1">{g.title}</p>
                    </div>
                    <span className="text-xs font-semibold text-slate-600 ml-2 flex-shrink-0">
                      {g.current}/{g.target}{g.unit}
                    </span>
                  </div>
                  <div className="w-full bg-slate-100 rounded-full h-1.5">
                    <div
                      className="h-1.5 rounded-full transition-all duration-700"
                      style={{
                        width: `${Math.min(100, (g.current / g.target) * 100)}%`,
                        backgroundColor: g.color,
                      }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            <div className="mt-4 pt-4 border-t border-slate-100">
              <div className="flex items-center gap-2 mb-2">
                <BookOpen size={13} className="text-slate-400" />
                <p className="text-xs text-slate-500">Предметов на семестр</p>
              </div>
              <div className="flex gap-1 flex-wrap">
                {subjects.map(s => (
                  <div
                    key={s.id}
                    title={s.name}
                    className="w-2.5 h-2.5 rounded-full"
                    style={{ backgroundColor: s.color }}
                  />
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
