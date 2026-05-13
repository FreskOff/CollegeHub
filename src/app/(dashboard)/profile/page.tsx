'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Mail, Phone, Calendar, MapPin, Camera,
  ChevronRight, TrendingUp, BookOpen, Award, AlertCircle,
  MessageSquare, Send, Lock, Shield, Smartphone, Eye, EyeOff,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import MiniSparkline from '@/components/ui/MiniSparkline';
import Modal from '@/components/ui/Modal';
import { useAppStore } from '@/lib/store';
import { semesterGoals, achievements } from '@/lib/data';

/* ─── password schema ─── */
const pwSchema = z.object({
  current:  z.string().min(1, 'Введите текущий пароль'),
  next:     z.string().min(8, 'Минимум 8 символов'),
  confirm:  z.string(),
}).refine((d) => d.next === d.confirm, { message: 'Пароли не совпадают', path: ['confirm'] });
type PwForm = z.infer<typeof pwSchema>;

/* ─── edit goal schema ─── */
const goalSchema = z.object({
  title:   z.string().min(5, 'Минимум 5 символов'),
  current: z.preprocess((v) => Number(v), z.number().min(0).max(100)),
  target:  z.preprocess((v) => Number(v), z.number().min(1).max(100)),
});
type GoalForm = { title: string; current: number; target: number };

const notifDefaults = [
  { id: 'tasks',     label: 'Уведомления о новых заданиях', sub: 'Будьте в курсе новых заданий и дедлайнов', enabled: true  },
  { id: 'deadlines', label: 'Напоминания о дедлайнах',       sub: 'Напоминания за день и за час',             enabled: true  },
  { id: 'news',      label: 'Новости и объявления',          sub: 'Актуальные новости колледжа и группы',     enabled: true  },
  { id: 'marketing', label: 'Маркетинговые рассылки',        sub: 'Информация о мероприятиях и партнёрах',    enabled: false },
];

export default function ProfilePage() {
  const { addToast } = useAppStore();
  const router = useRouter();

  const [notifs,       setNotifs]       = useState(notifDefaults);
  const [pwOpen,       setPwOpen]       = useState(false);
  const [showCurrent,  setShowCurrent]  = useState(false);
  const [showNext,     setShowNext]     = useState(false);
  const [deleteOpen,   setDeleteOpen]   = useState(false);
  const [goalOpen,     setGoalOpen]     = useState(false);
  const [editGoalIdx,  setEditGoalIdx]  = useState(0);
  const [goals,        setGoals]        = useState(semesterGoals.map((g) => ({ ...g })));

  const toggleNotif = (id: string) =>
    setNotifs((prev) => prev.map((n) => n.id === id ? { ...n, enabled: !n.enabled } : n));

  /* password form */
  const pwForm = useForm<PwForm>({ resolver: zodResolver(pwSchema) });
  const onPw = (_data: PwForm) => {
    addToast('Пароль успешно изменён', 'success');
    pwForm.reset();
    setPwOpen(false);
  };

  /* goal edit form */
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const goalForm = useForm<GoalForm>({ resolver: zodResolver(goalSchema) as any });
  const openGoalEdit = (idx: number) => {
    const g = goals[idx];
    goalForm.reset({ title: g.title, current: g.current, target: g.target });
    setEditGoalIdx(idx);
    setGoalOpen(true);
  };
  const onGoalSave = (data: GoalForm) => {
    setGoals((prev) => prev.map((g, i) => i === editGoalIdx ? { ...g, ...data } : g));
    addToast('Цель обновлена', 'success');
    setGoalOpen(false);
  };

  const currentGoal = goals[editGoalIdx];

  return (
    <div className="flex flex-col flex-1 min-h-0">
      <Header title="Профиль" subtitle="Управляйте своей учётной записью, достижениями и настройками" />

      <div className="flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-6">
        {/* Top row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-4">
          {/* User card */}
          <div className="bg-white rounded-2xl p-5 md:p-6 shadow-sm lg:col-span-2">
            <div className="flex items-start gap-5">
              <div className="relative shrink-0">
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-2xl font-bold">
                  АИ
                </div>
                <button
                  onClick={() => addToast('Загрузка фото появится скоро', 'info')}
                  className="absolute -bottom-1.5 -right-1.5 w-6 h-6 bg-gray-800 rounded-full flex items-center justify-center hover:bg-gray-700 transition-colors"
                >
                  <Camera size={11} className="text-white" />
                </button>
              </div>

              <div className="flex-1">
                <div className="flex items-center gap-3 mb-1">
                  <h2 className="text-xl font-bold text-gray-900">Алексей Иванов</h2>
                  <span className="text-xs bg-green-100 text-green-700 font-medium px-2.5 py-0.5 rounded-full">Активный студент</span>
                </div>
                <p className="text-xs text-gray-400 mb-3">ID: CH2022-1178</p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-6">
                  {[
                    { icon: <Mail size={13} />, label: 'Email',         value: 'alex.ivanov@collegehub.ru' },
                    { icon: <Calendar size={13} />, label: 'Дата рождения', value: '12 мая 2004' },
                    { icon: <Phone size={13} />, label: 'Телефон',       value: '+7 (999) 123-45-67' },
                    { icon: <MapPin size={13} />, label: 'Город',         value: 'Санкт-Петербург' },
                  ].map((f) => (
                    <div key={f.label} className="flex items-center gap-2">
                      <span className="text-gray-400">{f.icon}</span>
                      <div>
                        <p className="text-xs text-gray-400">{f.label}</p>
                        <p className="text-sm text-gray-800 font-medium">{f.value}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Performance */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 text-sm">Моя успеваемость</h3>
              <button onClick={() => router.push('/analytics')} className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1">
                Посмотреть аналитику <ChevronRight size={11} />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              {[
                { icon: <TrendingUp size={15} className="text-blue-500" />, label: 'Средний балл',    value: '78%',     trend: '+6% к прошлому семестру', trendColor: 'text-green-500', sparkline: [65,68,72,70,74,76,78] },
                { icon: <BookOpen size={15} className="text-green-500" />,  label: 'Сдано предметов', value: '32 / 41', trend: '78%',                      trendColor: 'text-gray-400',  sparkline: [] },
                { icon: <Shield size={15} className="text-purple-500" />,   label: 'Зачёты',          value: '8 / 10',  trend: '80%',                      trendColor: 'text-gray-400',  sparkline: [] },
                { icon: <AlertCircle size={15} className="text-orange-500" />, label: 'Долги',        value: '4',       trend: 'Нужно закрыть',            trendColor: 'text-orange-500',sparkline: [] },
              ].map((s, i) => (
                <div key={i} className="bg-gray-50 rounded-xl p-3">
                  <div className="flex items-center gap-1.5 mb-1">{s.icon}<span className="text-xs text-gray-400">{s.label}</span></div>
                  <p className="text-base font-bold text-gray-900">{s.value}</p>
                  {s.sparkline.length > 0 && <MiniSparkline data={s.sparkline} color="#3B82F6" width={80} height={20} />}
                  <p className={`text-xs ${s.trendColor}`}>{s.trend}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Middle row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-4">
          {/* Education info */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 text-sm mb-3">Образовательная информация</h3>
            <div className="space-y-3">
              {[
                { icon: <BookOpen size={13} />, label: 'Специальность', value: '09.02.07 Информационные системы и программирование' },
                { icon: <Award size={13} />,    label: 'Группа',        value: 'ИС-22-1' },
                { icon: <BookOpen size={13} />, label: 'Курс',          value: '2 курс'  },
                { icon: <Shield size={13} />,   label: 'Форма обучения',value: 'Очная'   },
                { icon: <MessageSquare size={13} />, label: 'Куратор',  value: 'Петрова Ольга Викторовна', actions: true },
              ].map((f) => (
                <div key={f.label} className="flex items-start gap-2.5">
                  <span className="text-gray-400 mt-0.5 shrink-0">{f.icon}</span>
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-400">{f.label}</p>
                    <p className="text-sm text-gray-800 font-medium">{f.value}</p>
                  </div>
                  {f.actions && (
                    <div className="flex gap-1 shrink-0">
                      <button onClick={() => addToast('Сообщение куратору отправлено', 'success')} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><MessageSquare size={13} /></button>
                      <button onClick={() => addToast('Email куратора скопирован', 'info')} className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-400"><Send size={13} /></button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Goals */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 text-sm">Цели на семестр</h3>
              <button onClick={() => openGoalEdit(0)} className="text-xs text-blue-500 hover:text-blue-600">Редактировать</button>
            </div>
            <div className="space-y-4">
              {goals.map((goal, idx) => (
                <div key={goal.id} className="cursor-pointer" onClick={() => openGoalEdit(idx)}>
                  <div className="flex items-center gap-2 mb-1.5">
                    <span>{goal.icon}</span>
                    <span className="text-xs font-medium text-gray-700 flex-1 hover:text-blue-600 transition-colors">{goal.title}</span>
                  </div>
                  <div className="h-2 bg-gray-100 rounded-full mb-1">
                    <div className="h-2 rounded-full transition-all" style={{ width: `${goal.current}%`, backgroundColor: goal.color }} />
                  </div>
                  <p className="text-xs text-gray-400 text-right">{goal.current}%</p>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 text-sm">Достижения и бейджи</h3>
              <button onClick={() => addToast('Все бейджи откроются скоро', 'info')} className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1">
                Все бейджи <ChevronRight size={11} />
              </button>
            </div>
            <div className="grid grid-cols-4 gap-3 mb-2">
              {achievements.map((ach) => {
                const gradients: Record<string, string> = {
                  '⭐': 'from-violet-400 to-purple-500',
                  '✅': 'from-green-400 to-emerald-500',
                  '</>': 'from-blue-400 to-indigo-500',
                  '📅': 'from-orange-400 to-amber-500',
                };
                return (
                  <div key={ach.id} className="flex flex-col items-center gap-1.5 cursor-pointer group" onClick={() => addToast(`Достижение: ${ach.title}`, 'info')}>
                    <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${gradients[ach.icon] ?? 'from-blue-400 to-indigo-500'} flex items-center justify-center group-hover:scale-105 transition-transform`}>
                      <span className="text-white text-lg">{ach.icon}</span>
                    </div>
                    <p className="text-xs text-center font-medium text-gray-700 leading-tight">{ach.title}</p>
                    <p className="text-xs text-center text-gray-400 leading-tight">{ach.date}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* Summary */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-bold text-gray-900 text-sm">Сводка по обучению</h3>
              <button onClick={() => router.push('/analytics')} className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1">
                Перейти к аналитике <ChevronRight size={11} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-3 mb-4">
              {[
                { label: 'Посещаемость',      value: '92%', trend: '+5%',  color: 'text-blue-600'   },
                { label: 'Выполнено заданий', value: '85%', trend: '+10%', color: 'text-green-600'  },
                { label: 'Пройдено тем',      value: '65%', trend: '+8%',  color: 'text-purple-600' },
              ].map((s) => (
                <div key={s.label} className="bg-gray-50 rounded-xl p-3 text-center">
                  <p className={`text-lg font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-gray-400">{s.label}</p>
                  <p className="text-xs text-green-500">{s.trend} к пр. сем.</p>
                </div>
              ))}
            </div>
            <div>
              <p className="text-xs text-gray-500 mb-2">Любимые предметы</p>
              <div className="flex flex-wrap gap-2">
                {[
                  { label: 'Веб-разработка', icon: '</>', bg: 'bg-green-50', text: 'text-green-600',  href: '/subjects' },
                  { label: 'Базы данных',    icon: '🗄',  bg: 'bg-purple-50',text: 'text-purple-600', href: '/subjects' },
                  { label: 'Математика',     icon: '√x', bg: 'bg-blue-50',  text: 'text-blue-600',   href: '/subjects' },
                ].map((s) => (
                  <button key={s.label} onClick={() => router.push(s.href)} className={`flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-lg ${s.bg} ${s.text} hover:opacity-80 transition-opacity`}>
                    <span>{s.icon}</span>{s.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Notifications */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 text-sm mb-3">Уведомления и предпочтения</h3>
            <div className="space-y-3.5">
              {notifs.map((n) => (
                <div key={n.id} className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-2.5">
                    <div className="w-6 h-6 bg-gray-100 rounded-md flex items-center justify-center mt-0.5 shrink-0">
                      <Mail size={12} className="text-gray-500" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-gray-800">{n.label}</p>
                      <p className="text-xs text-gray-400">{n.sub}</p>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      toggleNotif(n.id);
                      addToast(n.enabled ? `«${n.label}» отключены` : `«${n.label}» включены`, 'info');
                    }}
                    className={`relative inline-flex h-5 w-9 items-center rounded-full transition-colors shrink-0 ${n.enabled ? 'bg-blue-500' : 'bg-gray-200'}`}
                  >
                    <span className={`inline-block h-3.5 w-3.5 rounded-full bg-white shadow transition-transform ${n.enabled ? 'translate-x-4' : 'translate-x-1'}`} />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Security */}
          <div className="bg-white rounded-2xl p-5 shadow-sm">
            <h3 className="font-bold text-gray-900 text-sm mb-3">Безопасность и настройки</h3>
            <div className="space-y-1">
              <button onClick={() => setPwOpen(true)} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-gray-50 text-left transition-colors">
                <Lock size={14} className="text-gray-400 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">Сменить пароль</p>
                  <p className="text-xs text-gray-400">Рекомендуется обновить каждые 3 месяца</p>
                </div>
                <ChevronRight size={14} className="text-gray-300 shrink-0" />
              </button>
              <button onClick={() => addToast('2FA уже включена', 'success')} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-gray-50 text-left transition-colors">
                <Shield size={14} className="text-green-600 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">Двухфакторная аутентификация</p>
                  <p className="text-xs text-gray-400">Защитите свой аккаунт</p>
                </div>
                <span className="text-xs text-green-600 font-semibold shrink-0">Включено</span>
              </button>
              <button onClick={() => addToast('Управление устройствами откроется скоро', 'info')} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-gray-50 text-left transition-colors">
                <Smartphone size={14} className="text-gray-400 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-800">Привязанные устройства</p>
                  <p className="text-xs text-gray-400">Управление устройствами и сессиями</p>
                </div>
                <span className="text-xs text-blue-500 font-semibold shrink-0">3 устройства</span>
              </button>
              <button onClick={() => setDeleteOpen(true)} className="w-full flex items-center gap-3 px-3 py-3 rounded-xl hover:bg-red-50 text-left transition-colors">
                <AlertCircle size={14} className="text-red-500 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-500">Удалить аккаунт</p>
                  <p className="text-xs text-gray-400">Необратимое удаление аккаунта</p>
                </div>
                <ChevronRight size={14} className="text-gray-300 shrink-0" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="bg-white border-t border-gray-100 px-4 md:px-6 py-3 flex flex-col sm:flex-row justify-between items-center gap-2 shrink-0">
        <span className="text-xs text-gray-400">© 2024 CollegeHub. Все права защищены.</span>
        <div className="flex gap-4">
          {['Помощь', 'Поддержка', 'Конфиденциальность'].map((l) => (
            <button key={l} onClick={() => addToast(`${l} откроется скоро`, 'info')} className="text-xs text-gray-400 hover:text-gray-600 transition-colors">{l}</button>
          ))}
        </div>
      </div>

      {/* Password modal */}
      <Modal open={pwOpen} onClose={() => { setPwOpen(false); pwForm.reset(); }} title="Сменить пароль" size="sm">
        <form onSubmit={pwForm.handleSubmit(onPw)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Текущий пароль *</label>
            <div className="relative">
              <input type={showCurrent ? 'text' : 'password'} {...pwForm.register('current')} className="w-full border border-gray-200 rounded-lg px-3 py-2 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
              <button type="button" onClick={() => setShowCurrent((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showCurrent ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            {pwForm.formState.errors.current && <p className="text-xs text-red-500 mt-1">{pwForm.formState.errors.current.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Новый пароль *</label>
            <div className="relative">
              <input type={showNext ? 'text' : 'password'} {...pwForm.register('next')} className="w-full border border-gray-200 rounded-lg px-3 py-2 pr-9 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
              <button type="button" onClick={() => setShowNext((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                {showNext ? <EyeOff size={14} /> : <Eye size={14} />}
              </button>
            </div>
            {pwForm.formState.errors.next && <p className="text-xs text-red-500 mt-1">{pwForm.formState.errors.next.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Подтвердите пароль *</label>
            <input type="password" {...pwForm.register('confirm')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
            {pwForm.formState.errors.confirm && <p className="text-xs text-red-500 mt-1">{pwForm.formState.errors.confirm.message}</p>}
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={() => { setPwOpen(false); pwForm.reset(); }} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Отмена</button>
            <button type="submit" className="flex-1 py-2 bg-blue-600 rounded-xl text-sm text-white font-medium hover:bg-blue-700">Сохранить</button>
          </div>
        </form>
      </Modal>

      {/* Edit goal modal */}
      <Modal open={goalOpen} onClose={() => setGoalOpen(false)} title="Редактировать цель" size="sm">
        {currentGoal && (
          <form onSubmit={goalForm.handleSubmit(onGoalSave as any)} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">Название цели</label>
              <input {...goalForm.register('title')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
              {goalForm.formState.errors.title && <p className="text-xs text-red-500 mt-1">{goalForm.formState.errors.title.message}</p>}
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Текущий прогресс (%)</label>
                <input type="number" {...goalForm.register('current')} min={0} max={100} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">Целевое значение (%)</label>
                <input type="number" {...goalForm.register('target')} min={1} max={100} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200" />
              </div>
            </div>
            <div className="flex gap-2 pt-1">
              <button type="button" onClick={() => setGoalOpen(false)} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Отмена</button>
              <button type="submit" className="flex-1 py-2 bg-blue-600 rounded-xl text-sm text-white font-medium hover:bg-blue-700">Сохранить</button>
            </div>
          </form>
        )}
      </Modal>

      {/* Delete confirm modal */}
      <Modal open={deleteOpen} onClose={() => setDeleteOpen(false)} title="Удалить аккаунт" size="sm">
        <div className="space-y-4">
          <div className="p-3 bg-red-50 rounded-xl border border-red-100">
            <p className="text-sm font-semibold text-red-700 mb-1">Это необратимое действие</p>
            <p className="text-xs text-red-600">Все ваши данные, достижения и история обучения будут удалены без возможности восстановления.</p>
          </div>
          <p className="text-sm text-gray-600">Введите <span className="font-semibold">DELETE</span> для подтверждения:</p>
          <input
            type="text"
            placeholder="DELETE"
            className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-200 focus:border-red-400"
            onChange={(e) => {
              if (e.target.value === 'DELETE') {
                addToast('Ошибка: удаление недоступно в демо-режиме', 'error');
                setDeleteOpen(false);
              }
            }}
          />
          <div className="flex gap-2">
            <button onClick={() => setDeleteOpen(false)} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Отмена</button>
            <button className="flex-1 py-2 bg-red-500 rounded-xl text-sm text-white font-medium opacity-50 cursor-not-allowed">Удалить</button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
