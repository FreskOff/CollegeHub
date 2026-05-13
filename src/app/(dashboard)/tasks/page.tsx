'use client';

import { useState, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Calendar, Clock, CheckCircle2, AlertTriangle,
  Paperclip, LayoutGrid, List, Filter, Plus,
  ChevronRight, Bell, X, Upload,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import Modal from '@/components/ui/Modal';
import { useAppStore } from '@/lib/store';
import { subjects } from '@/lib/data';
import type { Task, TaskStatus } from '@/lib/types';

/* ─── constants ─── */
type TabKey = 'today' | 'week' | 'overdue' | 'submitted';
const TODAY = '2024-05-13';
const WEEK_END = '2024-05-19';

const columns: { key: TaskStatus; label: string; color: string; badgeBg: string; badgeText: string }[] = [
  { key: 'urgent',      label: 'Срочно',        color: 'text-red-600',   badgeBg: 'bg-red-100',   badgeText: 'text-red-700'   },
  { key: 'in-progress', label: 'В работе',       color: 'text-blue-600',  badgeBg: 'bg-blue-100',  badgeText: 'text-blue-700'  },
  { key: 'planned',     label: 'Запланировано',  color: 'text-gray-600',  badgeBg: 'bg-gray-100',  badgeText: 'text-gray-700'  },
  { key: 'submitted',   label: 'Сдано',          color: 'text-green-600', badgeBg: 'bg-green-100', badgeText: 'text-green-700' },
];

const calendarDays = [
  [29, 30, 1, 2, 3, 4, 5],
  [6, 7, 8, 9, 10, 11, 12],
  [13, 14, 15, 16, 17, 18, 19],
  [20, 21, 22, 23, 24, 25, 26],
  [27, 28, 29, 30, 31, 1, 2],
];
const urgentDays = new Set([13, 16]);
const weekDays = new Set([14, 15, 17, 19, 22]);

/* ─── new-task schema ─── */
const newTaskSchema = z.object({
  subjectId: z.string().min(1, 'Выберите предмет'),
  title: z.string().min(3, 'Минимум 3 символа').max(120, 'Слишком длинное'),
  deadline: z.string().min(1, 'Укажите дедлайн'),
  description: z.string().optional(),
});
type NewTaskForm = z.infer<typeof newTaskSchema>;

/* ─── helpers ─── */
function filterByTab(tasks: Task[], tab: TabKey): Task[] {
  switch (tab) {
    case 'today':
      return tasks.filter((t) => t.status !== 'submitted' && t.deadline <= TODAY);
    case 'week':
      return tasks.filter((t) => t.status !== 'submitted' && t.deadline > TODAY && t.deadline <= WEEK_END);
    case 'overdue':
      return tasks.filter((t) => t.status !== 'submitted' && t.deadline < TODAY);
    case 'submitted':
      return tasks.filter((t) => t.status === 'submitted');
    default:
      return tasks;
  }
}

/* ─── sub-components ─── */
function TaskBadge({ status }: { status: TaskStatus }) {
  const map: Record<TaskStatus, { label: string; cls: string }> = {
    urgent:      { label: 'Срочно',  cls: 'bg-red-100 text-red-600'    },
    'in-progress': { label: 'В работе', cls: 'bg-blue-100 text-blue-600' },
    planned:     { label: 'Запланировано', cls: 'bg-gray-100 text-gray-600' },
    submitted:   { label: 'Сдано',   cls: 'bg-green-100 text-green-600' },
  };
  const m = map[status];
  return <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${m.cls}`}>{m.label}</span>;
}

function TaskCard({ task, onAction }: { task: Task; onAction: (task: Task, action: 'open' | 'submit') => void }) {
  const isUrgent    = task.status === 'urgent';
  const isSubmitted = task.status === 'submitted';

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-3.5 shadow-sm border border-gray-50 hover:shadow-md transition-shadow"
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <div className={`w-6 h-6 rounded-lg ${task.subjectIconBg} flex items-center justify-center text-xs font-bold ${task.subjectIconColor}`}>
            {task.subjectIconLabel}
          </div>
          <span className="text-xs text-gray-500">{task.subjectName}</span>
        </div>
        {isSubmitted
          ? <CheckCircle2 size={15} className="text-green-500" />
          : <TaskBadge status={task.status} />}
      </div>

      <p className="text-sm font-semibold text-gray-900 mb-2 leading-snug">{task.title}</p>

      <div className={`flex items-center gap-1.5 mb-3 ${isUrgent ? 'text-red-500' : isSubmitted ? 'text-green-600' : 'text-gray-400'}`}>
        <Clock size={12} />
        <span className="text-xs">{task.deadlineDisplay}</span>
        {isUrgent && <span className="w-1.5 h-1.5 rounded-full bg-red-500 ml-auto" />}
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-gray-400">
          <Paperclip size={11} />
          {task.files > 0 ? `${task.files} файл${task.files > 1 ? 'а' : ''}` : '—'}
        </div>
        {!isSubmitted && (
          <button
            onClick={() => onAction(task, isUrgent ? 'submit' : 'open')}
            className={`text-xs font-medium px-3 py-1 rounded-lg transition-colors ${
              isUrgent
                ? 'bg-blue-600 text-white hover:bg-blue-700'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {isUrgent ? 'Сдать' : 'Открыть'}
          </button>
        )}
      </div>
    </motion.div>
  );
}

function TaskRow({ task, onAction }: { task: Task; onAction: (task: Task, action: 'open' | 'submit') => void }) {
  const isSubmitted = task.status === 'submitted';
  const isUrgent = task.status === 'urgent';
  return (
    <tr className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
      <td className="px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div className={`w-7 h-7 rounded-lg ${task.subjectIconBg} flex items-center justify-center text-xs font-bold ${task.subjectIconColor}`}>
            {task.subjectIconLabel}
          </div>
          <span className="text-xs text-gray-600">{task.subjectName}</span>
        </div>
      </td>
      <td className="px-4 py-3">
        <p className="text-sm font-medium text-gray-900">{task.title}</p>
      </td>
      <td className="px-4 py-3"><TaskBadge status={task.status} /></td>
      <td className={`px-4 py-3 text-xs ${isUrgent ? 'text-red-500 font-medium' : 'text-gray-500'}`}>
        {task.deadlineDisplay}
      </td>
      <td className="px-4 py-3 text-xs text-gray-400 flex items-center gap-1">
        <Paperclip size={11} />{task.files > 0 ? task.files : '—'}
      </td>
      <td className="px-4 py-3">
        {!isSubmitted && (
          <button
            onClick={() => onAction(task, isUrgent ? 'submit' : 'open')}
            className={`text-xs font-medium px-3 py-1.5 rounded-lg ${
              isUrgent ? 'bg-blue-600 text-white' : 'bg-gray-100 text-gray-700'
            }`}
          >
            {isUrgent ? 'Сдать' : 'Открыть'}
          </button>
        )}
      </td>
    </tr>
  );
}

/* ─── main page ─── */
export default function TasksPage() {
  const { tasks, addTask, updateTaskStatus, addToast } = useAppStore();

  const [activeTab, setActiveTab]   = useState<TabKey>('today');
  const [view, setView]             = useState<'kanban' | 'list'>('kanban');
  const [newTaskOpen, setNewTaskOpen] = useState(false);
  const [actionModal, setActionModal] = useState<{ task: Task; action: 'open' | 'submit' } | null>(null);

  /* ─── tab counts ─── */
  const tabCounts = useMemo(() => ({
    today:     filterByTab(tasks, 'today').length,
    week:      filterByTab(tasks, 'week').length,
    overdue:   filterByTab(tasks, 'overdue').length,
    submitted: filterByTab(tasks, 'submitted').length,
  }), [tasks]);

  /* ─── filtered tasks for current tab ─── */
  const filtered = useMemo(() => filterByTab(tasks, activeTab), [tasks, activeTab]);

  const byStatus = (status: TaskStatus) =>
    activeTab === 'today'
      ? tasks.filter((t) => t.status === status)
      : filtered.filter((t) => t.status === status);

  /* ─── new task form ─── */
  const { register, handleSubmit, formState: { errors }, reset } = useForm<NewTaskForm>({
    resolver: zodResolver(newTaskSchema),
  });

  const onNewTask = (data: NewTaskForm) => {
    const sub = subjects.find((s) => s.id === data.subjectId)!;
    const dateStr = new Date(data.deadline).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long' });
    const newTask: Task = {
      id: `t_${Date.now()}`,
      subjectId: data.subjectId,
      subjectName: sub.name,
      subjectIconBg: sub.iconBg,
      subjectIconLabel: sub.iconLabel,
      subjectIconColor: sub.iconColor,
      title: data.title,
      deadline: data.deadline,
      deadlineDisplay: `Срок: ${dateStr}`,
      status: 'planned',
      files: 0,
    };
    addTask(newTask);
    addToast('Задание создано', 'success');
    reset();
    setNewTaskOpen(false);
  };

  /* ─── task action ─── */
  const handleTaskAction = (task: Task, action: 'open' | 'submit') => {
    setActionModal({ task, action });
  };

  const confirmSubmit = () => {
    if (!actionModal) return;
    updateTaskStatus(actionModal.task.id, 'submitted');
    addToast(`«${actionModal.task.title}» сдано!`, 'success');
    setActionModal(null);
  };

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'today', label: 'Сегодня' },
    { key: 'week', label: 'На неделе' },
    { key: 'overdue', label: 'Просрочено' },
    { key: 'submitted', label: 'Выполнено' },
  ];

  return (
    <div className="flex flex-1 min-h-0">
      <div className="flex-1 flex flex-col min-h-0">
        <Header title="Задания" subtitle="Все ваши задания в одном месте. Планируйте, отслеживайте и сдавайте вовремя." />

        <div className="flex-1 overflow-y-auto p-6">
          {/* Stats */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            {[
              { icon: <Calendar size={22} className="text-blue-400" />,    label: 'Всего заданий',    value: String(tasks.length),                     sub: `+${tasks.filter(t=>t.isNew).length || 3} новых`,    subColor: 'text-blue-500',   bg: 'bg-blue-50'   },
              { icon: <AlertTriangle size={22} className="text-orange-400" />, label: 'Срочно',        value: String(tabCounts.today),                  sub: 'нужно сделать',       subColor: 'text-orange-500', bg: 'bg-orange-50' },
              { icon: <Clock size={22} className="text-purple-400" />,     label: 'На этой неделе',   value: String(tabCounts.week),                   sub: 'срок до сб 18 мая',   subColor: 'text-purple-500', bg: 'bg-purple-50' },
              { icon: <CheckCircle2 size={22} className="text-green-400" />, label: 'Выполнено',      value: String(tabCounts.submitted),              sub: `${Math.round(tabCounts.submitted / tasks.length * 100)}% от всех`, subColor: 'text-green-500', bg: 'bg-green-50' },
            ].map((s, i) => (
              <div key={i} className="bg-white rounded-xl px-5 py-4 shadow-sm flex items-center gap-4">
                <div className={`w-12 h-12 rounded-xl ${s.bg} flex items-center justify-center shrink-0`}>{s.icon}</div>
                <div>
                  <p className="text-xs text-gray-400 mb-0.5">{s.label}</p>
                  <p className="text-2xl font-bold text-gray-900">{s.value}</p>
                  <p className={`text-xs ${s.subColor}`}>{s.sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Tabs + view toggle */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center border-b border-gray-200 w-full">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors -mb-px ${
                    activeTab === tab.key
                      ? 'text-blue-600 border-blue-600'
                      : 'text-gray-500 border-transparent hover:text-gray-700'
                  }`}
                >
                  {tab.label}
                  {tabCounts[tab.key] > 0 && (
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-semibold ${
                      activeTab === tab.key ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-500'
                    }`}>{tabCounts[tab.key]}</span>
                  )}
                </button>
              ))}
              <div className="ml-auto flex items-center gap-2 pb-2">
                <div className="flex bg-gray-100 rounded-lg p-0.5">
                  <button onClick={() => setView('kanban')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md transition-colors ${view === 'kanban' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                    <LayoutGrid size={13} /> Канбан
                  </button>
                  <button onClick={() => setView('list')} className={`flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md transition-colors ${view === 'list' ? 'bg-white text-gray-800 shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}>
                    <List size={13} /> Список
                  </button>
                </div>
                <button
                  onClick={() => setNewTaskOpen(true)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition-colors"
                >
                  <Plus size={13} /> Новое задание
                </button>
              </div>
            </div>
          </div>

          {/* Kanban */}
          <AnimatePresence mode="wait">
            {view === 'kanban' ? (
              <motion.div key="kanban" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="grid grid-cols-4 gap-4">
                {columns.map((col) => {
                  const colTasks = byStatus(col.key);
                  return (
                    <div key={col.key}>
                      <div className="flex items-center gap-2 mb-3">
                        <h3 className={`font-semibold text-sm ${col.color}`}>{col.label}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${col.badgeBg} ${col.badgeText}`}>{colTasks.length}</span>
                      </div>
                      <div className="space-y-3">
                        {colTasks.length === 0
                          ? <p className="text-xs text-gray-400 py-4 text-center">Нет заданий</p>
                          : colTasks.map((task) => <TaskCard key={task.id} task={task} onAction={handleTaskAction} />)
                        }
                        {col.key !== 'submitted' && (
                          <button onClick={() => setNewTaskOpen(true)} className="w-full flex items-center gap-1.5 py-2 text-xs text-gray-400 hover:text-gray-600 transition-colors">
                            <Plus size={14} /> Новое задание
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </motion.div>
            ) : (
              <motion.div key="list" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
                  {filtered.length === 0 ? (
                    <p className="text-sm text-gray-400 text-center py-12">Нет заданий в этой категории</p>
                  ) : (
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-gray-100">
                          {['Предмет', 'Задание', 'Статус', 'Дедлайн', 'Файлы', ''].map((h) => (
                            <th key={h} className="text-left text-xs font-medium text-gray-400 px-4 py-3">{h}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {filtered.map((task) => (
                          <TaskRow key={task.id} task={task} onAction={handleTaskAction} />
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Right panel */}
      <div className="w-64 shrink-0 bg-white border-l border-gray-100 overflow-y-auto">
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <Calendar size={15} className="text-blue-500" />
              <h4 className="font-semibold text-sm text-gray-800">Календарь дедлайнов</h4>
            </div>
          </div>
          <div className="flex items-center justify-between mb-2">
            <button className="p-1 rounded hover:bg-gray-100 text-gray-400 text-sm">&lt;</button>
            <span className="text-xs font-semibold text-gray-700">Май 2024</span>
            <button className="p-1 rounded hover:bg-gray-100 text-blue-500 text-sm">&gt;</button>
          </div>
          <div className="grid grid-cols-7 gap-y-1 text-center">
            {['Пн','Вт','Ср','Чт','Пт','Сб','Вс'].map((d) => (
              <div key={d} className="text-xs text-gray-400 py-1">{d}</div>
            ))}
            {calendarDays.flat().map((day, i) => {
              const isToday  = day === 15;
              const isU      = urgentDays.has(day);
              const isW      = weekDays.has(day);
              const isOutside= (i < 2 && day > 20) || (i >= 33 && day < 10);
              return (
                <div key={i} className="flex items-center justify-center">
                  <div className={`w-6 h-6 flex items-center justify-center text-xs rounded-full cursor-pointer
                    ${isOutside ? 'text-gray-300' : ''}
                    ${isToday   ? 'bg-blue-600 text-white font-bold' : ''}
                    ${isU && !isToday ? 'bg-red-100 text-red-600 font-semibold' : ''}
                    ${isW && !isToday ? 'bg-purple-100 text-purple-600 font-semibold' : ''}
                    ${!isToday && !isU && !isW && !isOutside ? 'text-gray-700 hover:bg-gray-100' : ''}
                  `}>
                    {day}
                  </div>
                </div>
              );
            })}
          </div>
          <div className="flex flex-wrap gap-x-3 gap-y-1 mt-3">
            {[{ color:'bg-red-400', label:'Срочно' },{ color:'bg-purple-400', label:'На неделе' },{ color:'bg-green-400', label:'Позже' }].map((l) => (
              <div key={l.label} className="flex items-center gap-1">
                <div className={`w-2 h-2 rounded-full ${l.color}`}/><span className="text-xs text-gray-400">{l.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center gap-1.5 mb-3">
            <Bell size={14} className="text-gray-500" />
            <h4 className="font-semibold text-sm text-gray-800">Напоминания</h4>
          </div>
          <div className="space-y-2.5">
            {[
              { text: 'Сдать математику сегодня', sub: 'до 23:59', color: 'text-red-500' },
              { text: 'Веб-разработка', sub: 'завтра, 12:00', color: 'text-orange-500' },
              { text: 'Алгоритмы', sub: '19 мая, вс', color: 'text-blue-500' },
            ].map((r, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 bg-current ${r.color}`} />
                <div>
                  <p className="text-xs font-medium text-gray-800">{r.text}</p>
                  <p className={`text-xs ${r.color}`}>{r.sub}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="p-5">
          <h4 className="font-semibold text-sm text-gray-800 mb-3">Быстрые действия</h4>
          <div className="space-y-1">
            {[
              { icon: '📝', label: 'Создать новое задание', onClick: () => setNewTaskOpen(true) },
              { icon: '📅', label: 'Импортировать из календаря', onClick: () => addToast('Импорт пока недоступен', 'info') },
              { icon: '📋', label: 'Шаблоны заданий', onClick: () => addToast('Шаблоны пока недоступны', 'info') },
            ].map((a) => (
              <button key={a.label} onClick={a.onClick} className="w-full flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 text-left transition-colors">
                <span>{a.icon}</span>
                <span className="text-xs text-gray-700 font-medium">{a.label}</span>
                <ChevronRight size={12} className="text-gray-400 ml-auto" />
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* New task modal */}
      <Modal open={newTaskOpen} onClose={() => { setNewTaskOpen(false); reset(); }} title="Новое задание" size="md">
        <form onSubmit={handleSubmit(onNewTask)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Предмет *</label>
            <select {...register('subjectId')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 bg-white">
              <option value="">Выберите предмет</option>
              {subjects.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
            </select>
            {errors.subjectId && <p className="text-xs text-red-500 mt-1">{errors.subjectId.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Название задания *</label>
            <input {...register('title')} placeholder="Например: Лабораторная работа №5" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400" />
            {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Дедлайн *</label>
            <input type="date" {...register('deadline')} min="2024-05-13" className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400" />
            {errors.deadline && <p className="text-xs text-red-500 mt-1">{errors.deadline.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Описание</label>
            <textarea {...register('description')} rows={3} placeholder="Дополнительные детали..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400 resize-none" />
          </div>
          <div className="flex gap-2 pt-2">
            <button type="button" onClick={() => { setNewTaskOpen(false); reset(); }} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50 transition-colors">Отмена</button>
            <button type="submit" className="flex-1 py-2 bg-blue-600 rounded-xl text-sm text-white font-medium hover:bg-blue-700 transition-colors">Создать</button>
          </div>
        </form>
      </Modal>

      {/* Task action modal */}
      <Modal
        open={!!actionModal}
        onClose={() => setActionModal(null)}
        title={actionModal?.action === 'submit' ? 'Сдать задание' : 'Задание'}
        size="md"
      >
        {actionModal && (
          <div>
            <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-4">
              <div className={`w-8 h-8 rounded-lg ${actionModal.task.subjectIconBg} flex items-center justify-center text-xs font-bold ${actionModal.task.subjectIconColor}`}>
                {actionModal.task.subjectIconLabel}
              </div>
              <div>
                <p className="text-xs text-gray-500">{actionModal.task.subjectName}</p>
                <p className="text-sm font-semibold text-gray-900">{actionModal.task.title}</p>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
              <Clock size={13} />
              <span>{actionModal.task.deadlineDisplay}</span>
            </div>

            {actionModal.action === 'submit' ? (
              <>
                <div className="border-2 border-dashed border-gray-200 rounded-xl p-6 text-center mb-4 hover:border-blue-300 transition-colors cursor-pointer">
                  <Upload size={20} className="text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 font-medium">Прикрепить файл</p>
                  <p className="text-xs text-gray-400 mt-1">PDF, DOCX, ZIP до 50 МБ</p>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setActionModal(null)} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Отмена</button>
                  <button onClick={confirmSubmit} className="flex-1 py-2 bg-blue-600 rounded-xl text-sm text-white font-medium hover:bg-blue-700">Сдать задание</button>
                </div>
              </>
            ) : (
              <>
                <div className="space-y-3 mb-4">
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-500 mb-1">Статус выполнения</p>
                    <div className="h-2 bg-gray-200 rounded-full"><div className="h-2 bg-blue-500 rounded-full" style={{ width: '45%' }} /></div>
                    <p className="text-xs text-gray-500 mt-1">45% готово</p>
                  </div>
                  <div className="bg-gray-50 rounded-xl p-3">
                    <p className="text-xs text-gray-500 mb-1">Прикреплённые файлы</p>
                    <p className="text-sm text-gray-700">{actionModal.task.files > 0 ? `${actionModal.task.files} файл(а)` : 'Нет файлов'}</p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button onClick={() => setActionModal(null)} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Закрыть</button>
                  <button
                    onClick={() => { setActionModal({ task: actionModal.task, action: 'submit' }); }}
                    className="flex-1 py-2 bg-blue-600 rounded-xl text-sm text-white font-medium hover:bg-blue-700"
                  >
                    Перейти к сдаче
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </Modal>
    </div>
  );
}
