'use client';

import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  TrendingUp, Shield, Eye, AlertCircle, X,
  Calendar, ChevronRight, MessageSquare, BookOpen,
  ChevronDown, Sparkles, Search,
} from 'lucide-react';
import RadialProgress from '@/components/ui/RadialProgress';
import MiniSparkline from '@/components/ui/MiniSparkline';
import { useAppStore } from '@/lib/store';
import { subjects as allSubjects } from '@/lib/data';
import type { Subject, SubjectStatus } from '@/lib/types';

const statusConfig: Record<SubjectStatus, { label: string; bg: string; text: string }> = {
  excellent: { label: 'Отлично',          bg: 'bg-green-100',  text: 'text-green-700'  },
  good:      { label: 'Хорошо',           bg: 'bg-blue-100',   text: 'text-blue-700'   },
  stable:    { label: 'Стабильно',        bg: 'bg-gray-100',   text: 'text-gray-600'   },
  risk:      { label: 'Риск',             bg: 'bg-red-100',    text: 'text-red-600'    },
  warning:   { label: 'Нужно подтянуть', bg: 'bg-orange-100', text: 'text-orange-600' },
};

const STATUS_FILTERS: { value: SubjectStatus | 'all'; label: string }[] = [
  { value: 'all',      label: 'Все предметы' },
  { value: 'excellent',label: 'Отлично'      },
  { value: 'good',     label: 'Хорошо'       },
  { value: 'stable',   label: 'Стабильно'    },
  { value: 'warning',  label: 'Подтянуть'    },
  { value: 'risk',     label: 'Риск'         },
];

function StatusBadge({ status }: { status: SubjectStatus }) {
  const cfg = statusConfig[status];
  return <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.text}`}>{cfg.label}</span>;
}

function SubjectCard({ subject, selected, onClick }: { subject: Subject; selected: boolean; onClick: () => void }) {
  return (
    <motion.div
      whileHover={{ y: -2, boxShadow: '0 8px 30px rgba(0,0,0,0.1)' }}
      onClick={onClick}
      className={`bg-white rounded-2xl p-4 md:p-5 cursor-pointer transition-all border-2 ${
        selected ? 'border-blue-400 shadow-lg shadow-blue-100' : 'border-transparent shadow-sm hover:shadow-md'
      }`}
    >
      <div className="flex items-start justify-between mb-3 md:mb-4">
        <div className="flex items-center gap-2 md:gap-3">
          <div className={`w-9 h-9 md:w-10 md:h-10 rounded-xl ${subject.iconBg} flex items-center justify-center text-sm font-bold ${subject.iconColor}`}>
            {subject.iconLabel}
          </div>
          <div>
            <p className="font-semibold text-gray-900 text-sm leading-tight">{subject.name}</p>
            <p className="text-xs text-gray-400 hidden sm:block">{subject.teacher}</p>
          </div>
        </div>
        <StatusBadge status={subject.status} />
      </div>

      <div className="flex items-center gap-3 md:gap-4 mb-3">
        <RadialProgress value={subject.grade} color={subject.color} size={70} />
        <div className="flex-1 space-y-1.5 md:space-y-2">
          {[
            { label: 'Посещаемость', value: `${subject.attendance}%` },
            { label: 'Задания',      value: `${subject.tasksCompleted} / ${subject.tasksTotal}` },
            { label: 'Прогресс',     value: `${subject.progress}%` },
          ].map((row) => (
            <div key={row.label} className="flex justify-between items-center text-xs">
              <span className="text-gray-500">{row.label}</span>
              <span className="font-semibold text-gray-800">{row.value}</span>
            </div>
          ))}
          <div className="h-1.5 bg-gray-100 rounded-full">
            <div className="h-1.5 rounded-full" style={{ width: `${subject.progress}%`, backgroundColor: subject.color }} />
          </div>
        </div>
      </div>

      <div className="mb-2 -mx-1 hidden sm:block">
        <MiniSparkline data={subject.sparkline} color={subject.color} width={240} height={28} />
      </div>

      <div className="flex items-center justify-between pt-2 md:pt-3 border-t border-gray-50">
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Calendar size={11} />
          <span className="hidden sm:inline">Следующее занятие</span>
          <span className="sm:hidden">След.</span>
        </div>
        <span className="text-xs font-semibold text-blue-600">{subject.nextClass.day}, {subject.nextClass.time}</span>
      </div>
    </motion.div>
  );
}

function SubjectPanel({ subject, onClose }: { subject: Subject; onClose: () => void }) {
  const { addToast } = useAppStore();

  return (
    <>
      {/* Mobile overlay backdrop */}
      <div
        className="fixed inset-0 bg-black/30 z-30 lg:hidden"
        onClick={onClose}
      />
      <motion.div
        initial={{ x: 320, opacity: 0 }}
        animate={{ x: 0, opacity: 1 }}
        exit={{ x: 320, opacity: 0 }}
        transition={{ type: 'spring', stiffness: 300, damping: 30 }}
        className="fixed right-0 top-14 bottom-16 z-40 w-[85vw] max-w-xs lg:static lg:top-auto lg:bottom-auto lg:z-auto lg:w-72 lg:max-w-none shrink-0 bg-white border-l border-gray-100 flex flex-col overflow-y-auto shadow-xl lg:shadow-none"
      >
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-bold text-gray-900 text-lg">{subject.name}</h3>
            <button onClick={onClose} className="p-1 rounded-lg hover:bg-gray-100 transition-colors">
              <X size={16} className="text-gray-500" />
            </button>
          </div>
          <div className="flex items-center gap-3 mb-3">
            <div className={`w-10 h-10 rounded-xl ${subject.iconBg} flex items-center justify-center text-sm font-bold ${subject.iconColor}`}>
              {subject.iconLabel}
            </div>
            <div>
              <p className="font-medium text-gray-800 text-sm">{subject.teacher}</p>
              <p className="text-xs text-gray-400">доцент</p>
            </div>
            <StatusBadge status={subject.status} />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => addToast(`Сообщение отправлено ${subject.teacher}`, 'success')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <MessageSquare size={13} /> Сообщение
            </button>
            <button
              onClick={() => addToast('Материалы откроются скоро', 'info')}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg border border-gray-200 text-xs font-medium text-gray-600 hover:bg-gray-50 transition-colors"
            >
              <BookOpen size={13} /> Материалы
            </button>
          </div>
        </div>

        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <h4 className="font-semibold text-gray-800 text-sm">Расписание</h4>
            <button onClick={() => addToast('Полное расписание откроется скоро', 'info')} className="text-xs text-blue-500 font-medium hover:text-blue-600">
              Смотреть все
            </button>
          </div>
          <div className="space-y-2">
            {subject.schedule.map((s, i) => (
              <div key={i} className="flex items-center justify-between text-sm">
                <span className="font-medium text-gray-500 w-6">{s.day}</span>
                <span className="text-gray-700">{s.time}</span>
                <span className="text-gray-400 text-xs">{s.room}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 border-b border-gray-100">
          <h4 className="font-semibold text-gray-800 text-sm mb-3">Ближайшие дедлайны</h4>
          <div className="space-y-2.5">
            {subject.deadlines.map((d) => (
              <div key={d.id} className="flex items-start gap-2.5">
                <div className="w-1.5 h-1.5 rounded-full bg-blue-400 mt-1.5 shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 mb-0.5">
                    <span className="text-xs font-medium text-gray-800 truncate">{d.title}</span>
                    <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded shrink-0">{d.type}</span>
                  </div>
                </div>
                <span className="text-xs text-gray-400 shrink-0">{d.date}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-center gap-1.5 mb-2">
            <Sparkles size={14} className="text-blue-500" />
            <h4 className="font-semibold text-gray-800 text-sm">Рекомендация</h4>
          </div>
          <div className="bg-green-50 rounded-xl p-3 mb-3">
            <p className="text-xs font-semibold text-green-700 mb-1">Вы хорошо справляетесь!</p>
            <p className="text-xs text-green-600 leading-relaxed">{subject.recommendation}</p>
          </div>
          <button
            onClick={() => addToast('Материалы откроются скоро', 'info')}
            className="w-full flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-50 text-xs font-medium text-blue-600 hover:bg-blue-100 transition-colors"
          >
            Перейти к материалам <ChevronRight size={13} />
          </button>
        </div>
      </motion.div>
    </>
  );
}

export default function SubjectsPage() {
  const { addToast } = useAppStore();
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<SubjectStatus | 'all'>('all');

  const subjects = useMemo(() => {
    let list = allSubjects;
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter((s) => s.name.toLowerCase().includes(q) || s.teacher.toLowerCase().includes(q));
    }
    if (statusFilter !== 'all') list = list.filter((s) => s.status === statusFilter);
    return list;
  }, [search, statusFilter]);

  const avgGrade       = Math.round(allSubjects.reduce((s, x) => s + x.grade, 0) / allSubjects.length);
  const avgAttendance  = Math.round(allSubjects.reduce((s, x) => s + x.attendance, 0) / allSubjects.length);
  const totalTasksDone = allSubjects.reduce((s, x) => s + x.tasksCompleted, 0);
  const totalTasksAll  = allSubjects.reduce((s, x) => s + x.tasksTotal, 0);

  return (
    <div className="flex flex-1 min-h-0">
      <div className="flex-1 flex flex-col min-h-0">
        {/* Header */}
        <div className="px-4 md:px-8 py-4 md:py-5 bg-white border-b border-gray-100 shrink-0">
          <div className="flex items-center justify-between gap-3 mb-3 md:mb-0">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-gray-900">Предметы</h1>
              <p className="text-xs md:text-sm text-gray-400 mt-0.5 hidden sm:block">Обзор всех предметов, прогресс и важная информация</p>
            </div>
            <div className="relative shrink-0">
              <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Поиск..."
                className="pl-8 pr-4 py-2 text-sm bg-gray-50 border border-gray-100 rounded-lg w-36 sm:w-56 md:w-64 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300"
              />
              {search && (
                <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                  <X size={13} className="text-gray-400 hover:text-gray-600" />
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-6">
          {/* Filters */}
          <div className="flex items-center gap-2 mb-4 overflow-x-auto pb-1 scrollbar-hide">
            {STATUS_FILTERS.map((f) => (
              <button
                key={f.value}
                onClick={() => setStatusFilter(f.value)}
                className={`px-3 py-1.5 text-xs md:text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  statusFilter === f.value
                    ? 'bg-blue-600 text-white'
                    : 'border border-gray-200 bg-white text-gray-600 hover:bg-gray-50'
                }`}
              >
                {f.label}
              </button>
            ))}
            <button
              onClick={() => addToast('Смена семестра пока недоступна', 'info')}
              className="flex items-center gap-1 px-3 py-1.5 border border-gray-200 bg-white text-xs md:text-sm text-gray-600 rounded-lg hover:bg-gray-50 ml-1 whitespace-nowrap shrink-0"
            >
              Весенний 2024 <ChevronDown size={12} />
            </button>
          </div>

          {/* Stats row */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-2 md:gap-3 mb-5">
            {[
              { icon: <TrendingUp size={14} className="text-blue-500" />,    label: 'Средний балл',      value: `${avgGrade}%`,              sub: '+6% к прошлому', subColor: 'text-green-500' },
              { icon: <Shield size={14} className="text-indigo-500" />,      label: 'Предметов',         value: `${allSubjects.length}`,     sub: 'активных',       subColor: 'text-gray-400'  },
              { icon: <Eye size={14} className="text-cyan-500" />,           label: 'Посещаемость',      value: `${avgAttendance}%`,         sub: '+4% к прошлому', subColor: 'text-green-500' },
              { icon: <AlertCircle size={14} className="text-orange-500" />, label: 'Заданий выполнено', value: `${totalTasksDone}/${totalTasksAll}`, sub: '80% от числа', subColor: 'text-gray-400' },
            ].map((stat, i) => (
              <div key={i} className="bg-white rounded-xl px-3 md:px-4 py-2.5 md:py-3 shadow-sm">
                <div className="flex items-center gap-1.5 mb-1">{stat.icon}<span className="text-xs text-gray-400">{stat.label}</span></div>
                <p className="font-bold text-gray-900 text-sm md:text-base">{stat.value}</p>
                <p className={`text-xs mt-0.5 ${stat.subColor} hidden sm:block`}>{stat.sub}</p>
              </div>
            ))}
          </div>

          {/* Empty state */}
          {subjects.length === 0 && (
            <div className="text-center py-16">
              <p className="text-gray-400 text-sm">Предметы не найдены</p>
              <button onClick={() => { setSearch(''); setStatusFilter('all'); }} className="mt-2 text-blue-500 text-sm hover:text-blue-600">
                Сбросить фильтры
              </button>
            </div>
          )}

          {/* Grid */}
          <div className={`grid gap-3 md:gap-4 ${
            selectedSubject
              ? 'grid-cols-1 sm:grid-cols-2'
              : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
          }`}>
            <AnimatePresence>
              {subjects.map((subject) => (
                <SubjectCard
                  key={subject.id}
                  subject={subject}
                  selected={selectedSubject?.id === subject.id}
                  onClick={() => setSelectedSubject(selectedSubject?.id === subject.id ? null : subject)}
                />
              ))}
            </AnimatePresence>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {selectedSubject && (
          <SubjectPanel subject={selectedSubject} onClose={() => setSelectedSubject(null)} />
        )}
      </AnimatePresence>
    </div>
  );
}
