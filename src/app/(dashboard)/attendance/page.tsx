'use client';

import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  Shield, Clock, AlertTriangle, ChevronRight,
  Download, RefreshCw, ChevronDown, ChevronLeft,
} from 'lucide-react';
import Header from '@/components/layout/Header';
import MiniSparkline from '@/components/ui/MiniSparkline';
import RadialProgress from '@/components/ui/RadialProgress';
import Modal from '@/components/ui/Modal';
import { useAppStore } from '@/lib/store';
import { attendanceDays, subjectAttendance, weeklyTrend } from '@/lib/data';
import type { AttendanceStatus } from '@/lib/types';

/* ─── absence schema ─── */
const absenceSchema = z.object({
  date:      z.string().min(1, 'Укажите дату'),
  subjectId: z.string().min(1, 'Выберите предмет'),
  reason:    z.enum(['illness', 'family', 'official', 'other'], { message: 'Выберите причину' }),
  comment:   z.string().optional(),
});
type AbsenceForm = z.infer<typeof absenceSchema>;

/* ─── calendar data ─── */
const statusColor: Record<AttendanceStatus, string> = {
  present: 'bg-green-500',
  late:    'bg-orange-400',
  absent:  'bg-red-500',
  excused: 'bg-blue-400',
  weekend: 'bg-gray-200',
  future:  'bg-gray-100',
};

const MONTHS = [
  { label: 'Апрель 2024', offset: -1 },
  { label: 'Май 2024',    offset: 0  },
  { label: 'Июнь 2024',   offset: 1  },
];

const MAY_WEEKS = [
  { start: 29, days: ['2024-04-29','2024-04-30','2024-05-01','2024-05-02','2024-05-03','2024-05-04','2024-05-05'] },
  { start: 6,  days: ['2024-05-06','2024-05-07','2024-05-08','2024-05-09','2024-05-10','2024-05-11','2024-05-12'] },
  { start: 13, days: ['2024-05-13','2024-05-14','2024-05-15','2024-05-16','2024-05-17','2024-05-18','2024-05-19'] },
  { start: 20, days: ['2024-05-20','2024-05-21','2024-05-22','2024-05-23','2024-05-24','2024-05-25','2024-05-26'] },
  { start: 27, days: ['2024-05-27','2024-05-28','2024-05-29','2024-05-30','2024-05-31'] },
];

const APR_WEEKS = [
  { start: 1,  days: ['2024-04-01','2024-04-02','2024-04-03','2024-04-04','2024-04-05','2024-04-06','2024-04-07'] },
  { start: 8,  days: ['2024-04-08','2024-04-09','2024-04-10','2024-04-11','2024-04-12','2024-04-13','2024-04-14'] },
  { start: 15, days: ['2024-04-15','2024-04-16','2024-04-17','2024-04-18','2024-04-19','2024-04-20','2024-04-21'] },
  { start: 22, days: ['2024-04-22','2024-04-23','2024-04-24','2024-04-25','2024-04-26','2024-04-27','2024-04-28'] },
  { start: 29, days: ['2024-04-29','2024-04-30'] },
];

const JUN_WEEKS = [
  { start: 1,  days: ['2024-06-03','2024-06-04','2024-06-05','2024-06-06','2024-06-07','2024-06-08','2024-06-09'] },
  { start: 10, days: ['2024-06-10','2024-06-11','2024-06-12','2024-06-13','2024-06-14','2024-06-15','2024-06-16'] },
  { start: 17, days: ['2024-06-17','2024-06-18','2024-06-19','2024-06-20','2024-06-21','2024-06-22','2024-06-23'] },
  { start: 24, days: ['2024-06-24','2024-06-25','2024-06-26','2024-06-27','2024-06-28','2024-06-29','2024-06-30'] },
];

const MONTH_WEEKS = [APR_WEEKS, MAY_WEEKS, JUN_WEEKS];

const statusMap: Record<string, AttendanceStatus> = {};
attendanceDays.forEach((d) => { statusMap[d.date] = d.status; });

function getStatus(date: string): AttendanceStatus {
  return statusMap[date] ?? (date < '2024-05-13' ? 'present' : 'future');
}
function getDayNum(dateStr: string) {
  return parseInt(dateStr.split('-')[2], 10);
}

const weekDayLabels = ['Пн','Вт','Ср','Чт','Пт','Сб','Вс'];

export default function AttendancePage() {
  const { addToast } = useAppStore();
  const [showAll,      setShowAll]      = useState(false);
  const [monthIdx,     setMonthIdx]     = useState(1);
  const [absenceOpen,  setAbsenceOpen]  = useState(false);
  const [certOpen,     setCertOpen]     = useState(false);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const displayed = showAll ? subjectAttendance : subjectAttendance.slice(0, 5);
  const weeks     = MONTH_WEEKS[monthIdx] ?? MAY_WEEKS;

  const handleRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => { setIsRefreshing(false); addToast('Данные обновлены', 'success'); }, 1200);
  };

  /* ─── absence form ─── */
  const { register, handleSubmit, formState: { errors }, reset } = useForm<AbsenceForm>({
    resolver: zodResolver(absenceSchema),
  });

  const onAbsence = (data: AbsenceForm) => {
    void data;
    addToast('Заявка на отсутствие отправлена', 'success');
    reset();
    setAbsenceOpen(false);
  };

  return (
    <div className="flex flex-1 min-h-0">
      <div className="flex-1 flex flex-col min-h-0">
        <Header title="Посещаемость" subtitle="Отслеживайте посещаемость, пропуски и опоздания по всем предметам" />

        <div className="flex-1 overflow-y-auto p-6">
          {/* Stats row */}
          <div className="grid grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-2xl p-5 shadow-sm flex items-center gap-4">
              <RadialProgress value={86} color="#3B82F6" size={80} />
              <div>
                <p className="text-xs text-gray-400 mb-1">Общая посещаемость</p>
                <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-medium">Хорошо</span>
                <p className="text-xs text-gray-400 mt-2">Выше минимального порога (75%)</p>
                <p className="text-xs text-green-500 mt-0.5">+6% к прошлому месяцу</p>
              </div>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-9 h-9 bg-green-100 rounded-xl flex items-center justify-center">
                  <Shield size={18} className="text-green-600" />
                </div>
                <span className="text-xs text-gray-400">Уважительные пропуски</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">5 <span className="text-base font-normal text-gray-400">дней</span></p>
              <p className="text-xs text-gray-400 mt-1">из 10 разрешённых</p>
              <div className="h-1.5 bg-gray-100 rounded-full mt-2">
                <div className="h-1.5 bg-green-400 rounded-full" style={{ width: '50%' }} />
              </div>
              <p className="text-xs text-gray-400 mt-1">50% использовано</p>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <div className="w-9 h-9 bg-orange-100 rounded-xl flex items-center justify-center">
                  <Clock size={18} className="text-orange-500" />
                </div>
                <span className="text-xs text-gray-400">Опоздания</span>
              </div>
              <p className="text-3xl font-bold text-gray-900">3 <span className="text-base font-normal text-gray-400">раза</span></p>
              <p className="text-xs text-gray-400 mt-1">в этом семестре</p>
              <p className="text-xs text-orange-500 mt-3 font-medium">Старайтесь приходить вовремя</p>
            </div>

            <div className="bg-white rounded-2xl p-5 shadow-sm">
              <p className="text-xs text-gray-400 mb-2">Тренд за неделю</p>
              <MiniSparkline data={weeklyTrend} color="#8B5CF6" width={160} height={50} />
              <div className="flex justify-between text-xs text-gray-400 mt-1">
                <span>50%</span><span>75%</span><span>100%</span>
              </div>
            </div>
          </div>

          {/* Calendar */}
          <div className="bg-white rounded-2xl p-6 shadow-sm mb-5">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-3">
              <h3 className="font-bold text-gray-900">Календарь посещаемости</h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setMonthIdx((i) => Math.max(0, i - 1))}
                  disabled={monthIdx === 0}
                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronLeft size={15} />
                </button>
                <span className="text-sm font-semibold text-gray-700 w-32 text-center">{MONTHS[monthIdx].label}</span>
                <button
                  onClick={() => setMonthIdx((i) => Math.min(MONTHS.length - 1, i + 1))}
                  disabled={monthIdx === MONTHS.length - 1}
                  className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                >
                  <ChevronRight size={15} />
                </button>
              </div>
              <div className="flex items-center gap-4 text-xs text-gray-500 flex-wrap">
                {[
                  { color: 'bg-green-500', label: 'Присутствовал' },
                  { color: 'bg-orange-400', label: 'Опоздание' },
                  { color: 'bg-red-500', label: 'Отсутствовал' },
                  { color: 'bg-blue-400', label: 'Уваж. причина' },
                  { color: 'bg-gray-200', label: 'Выходной' },
                ].map((l) => (
                  <div key={l.label} className="flex items-center gap-1.5">
                    <div className={`w-2.5 h-2.5 rounded-full ${l.color}`} />
                    {l.label}
                  </div>
                ))}
              </div>
            </div>

            <div className="overflow-x-auto">
              <div className="grid" style={{ gridTemplateColumns: 'auto repeat(7, 1fr)' }}>
                <div />
                {weekDayLabels.map((d) => (
                  <div key={d} className="text-center text-xs font-medium text-gray-400 py-2">{d}</div>
                ))}
                {weeks.map((week, wi) => (
                  <React.Fragment key={`week-${wi}`}>
                    <div className="text-xs text-gray-400 flex items-center pr-3">{week.start}</div>
                    {week.days.map((date) => {
                      const status = getStatus(date);
                      const dayN   = getDayNum(date);
                      return (
                        <div key={date} className="flex flex-col items-center py-2 gap-1.5">
                          <div
                            className={`w-3 h-3 rounded-full ${statusColor[status]} cursor-pointer hover:scale-125 transition-transform`}
                            title={`${date}: ${status}`}
                          />
                          <span className="text-xs text-gray-400">{dayN}</span>
                        </div>
                      );
                    })}
                    {week.days.length < 7 && Array.from({ length: 7 - week.days.length }).map((_, i) => (
                      <div key={`empty-${wi}-${i}`} />
                    ))}
                  </React.Fragment>
                ))}
              </div>
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-2xl shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-50">
              <h3 className="font-bold text-gray-900">Посещаемость по предметам</h3>
              <div className="flex items-center gap-2">
                <button className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50">
                  Все предметы <ChevronDown size={12} />
                </button>
                <button
                  onClick={() => addToast('Файл экспортирован', 'success')}
                  className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-200 rounded-lg text-xs text-gray-600 hover:bg-gray-50"
                >
                  <Download size={12} /> Экспорт
                </button>
              </div>
            </div>
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-50">
                  {['Предмет','Всего занятий','Посещено','Пропуски','Опоздания','Посещаемость',''].map((h) => (
                    <th key={h} className="text-left text-xs font-medium text-gray-400 px-6 py-3">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {displayed.map((row) => (
                  <tr
                    key={row.subjectId}
                    className="border-b border-gray-50 hover:bg-gray-50 transition-colors cursor-pointer"
                    onClick={() => addToast(`Детали: ${row.subjectName}`, 'info')}
                  >
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 rounded-lg ${row.iconBg} flex items-center justify-center text-xs font-bold ${row.iconColor}`}>{row.iconLabel}</div>
                        <div>
                          <p className="text-sm font-semibold text-gray-900">{row.subjectName}</p>
                          <p className="text-xs text-gray-400">{row.teacher}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-700 text-center">{row.totalClasses}</td>
                    <td className="px-6 py-4 text-sm text-gray-700 text-center">{row.attended}</td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-sm font-semibold ${row.missed > 0 ? 'text-red-500' : 'text-gray-700'}`}>{row.missed}</span>
                    </td>
                    <td className="px-6 py-4 text-center">
                      <span className={`text-sm font-semibold ${row.late > 0 ? 'text-orange-500' : 'text-gray-700'}`}>{row.late}</span>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex-1 h-2 bg-gray-100 rounded-full">
                          <div className="h-2 rounded-full" style={{ width: `${row.percentage}%`, backgroundColor: row.percentage >= 80 ? '#22C55E' : row.percentage >= 70 ? '#F97316' : '#EF4444' }} />
                        </div>
                        <span className="text-sm font-semibold text-gray-700 w-10 text-right">{row.percentage}%</span>
                      </div>
                    </td>
                    <td className="px-6 py-4"><ChevronRight size={14} className="text-gray-300" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!showAll && subjectAttendance.length > 5 && (
              <div className="py-4 text-center border-t border-gray-50">
                <button onClick={() => setShowAll(true)} className="flex items-center gap-1.5 mx-auto text-sm text-blue-500 font-medium hover:text-blue-600">
                  Показать все предметы ({subjectAttendance.length}) <ChevronDown size={13} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Right panel */}
      <div className="w-64 shrink-0 bg-white border-l border-gray-100 overflow-y-auto">
        <div className="p-5 border-b border-gray-100">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-1.5">
              <AlertTriangle size={14} className="text-red-500" />
              <h4 className="font-semibold text-sm text-gray-800">Внимание</h4>
            </div>
            <span className="bg-red-100 text-red-600 text-xs font-semibold px-2 py-0.5 rounded-full">2</span>
          </div>
          <div className="space-y-3">
            <div className="p-3 bg-red-50 rounded-xl border border-red-100">
              <div className="flex items-center gap-2 mb-1">
                <div className="w-6 h-6 rounded-md bg-rose-100 flex items-center justify-center text-xs font-bold text-rose-600">EN</div>
                <p className="text-xs font-semibold text-gray-800">Английский язык</p>
              </div>
              <p className="text-xs text-red-500 font-medium">Посещаемость ниже минимального порога</p>
              <p className="text-xs text-gray-400 mt-0.5">69%</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-xl border border-orange-100">
              <p className="text-xs font-semibold text-gray-800 mb-1">2 пропуска подряд</p>
              <p className="text-xs text-gray-500">Математика, 9 мая и 10 мая</p>
              <p className="text-xs text-orange-500 mt-1">Старайтесь не пропускать занятия</p>
            </div>
          </div>
          <button
            onClick={() => addToast('Все предупреждения откроются скоро', 'info')}
            className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1 mt-3"
          >
            Все предупреждения <ChevronRight size={11} />
          </button>
        </div>

        <div className="p-5 border-b border-gray-100">
          <h4 className="font-semibold text-sm text-gray-800 mb-3">Как сохранить стипендию</h4>
          <div className="space-y-2">
            {[
              { ok: true,  text: 'Держите общую посещаемость выше 75%' },
              { ok: true,  text: 'Не более 10 пропусков без уважительной причины' },
              { ok: false, text: 'Своевременно сообщайте об уважительных причинах' },
            ].map((tip, i) => (
              <div key={i} className="flex items-start gap-2">
                <div className={`w-4 h-4 rounded-full flex items-center justify-center mt-0.5 shrink-0 text-xs ${tip.ok ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                  {tip.ok ? '✓' : '○'}
                </div>
                <p className="text-xs text-gray-600">{tip.text}</p>
              </div>
            ))}
          </div>
          <button
            onClick={() => addToast('Информация о стипендии откроется скоро', 'info')}
            className="text-xs text-blue-500 hover:text-blue-600 flex items-center gap-1 mt-3"
          >
            Узнать больше <ChevronRight size={11} />
          </button>
        </div>

        <div className="p-5">
          <h4 className="font-semibold text-sm text-gray-800 mb-3">Быстрые действия</h4>
          <div className="space-y-2">
            {[
              { icon: '📅', title: 'Сообщить об отсутствии', sub: 'Отправить заявку', onClick: () => setAbsenceOpen(true) },
              { icon: '📄', title: 'Запросить справку',      sub: 'Подтверждение пропуска', onClick: () => setCertOpen(true) },
              { icon: '📋', title: 'Просмотреть журнал',     sub: 'Полный отчёт', onClick: () => addToast('Журнал откроется скоро', 'info') },
            ].map((a) => (
              <button key={a.title} onClick={a.onClick} className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl hover:bg-gray-50 text-left transition-colors">
                <span className="text-base">{a.icon}</span>
                <div>
                  <p className="text-xs font-semibold text-gray-800">{a.title}</p>
                  <p className="text-xs text-gray-400">{a.sub}</p>
                </div>
                <ChevronRight size={12} className="text-gray-400 ml-auto" />
              </button>
            ))}
          </div>
          <p className="text-xs text-gray-400 text-center mt-4 flex items-center justify-center gap-1.5">
            Данные обновлены сегодня в 09:30
            <button onClick={handleRefresh} className={`transition-transform ${isRefreshing ? 'animate-spin' : ''}`}>
              <RefreshCw size={11} className="text-gray-400" />
            </button>
          </p>
        </div>
      </div>

      {/* Absence modal */}
      <Modal open={absenceOpen} onClose={() => { setAbsenceOpen(false); reset(); }} title="Сообщить об отсутствии" size="md">
        <form onSubmit={handleSubmit(onAbsence)} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Дата *</label>
            <input type="date" {...register('date')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 focus:border-blue-400" />
            {errors.date && <p className="text-xs text-red-500 mt-1">{errors.date.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Предмет *</label>
            <select {...register('subjectId')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white">
              <option value="">Выберите предмет</option>
              {subjectAttendance.map((s) => <option key={s.subjectId} value={s.subjectId}>{s.subjectName}</option>)}
            </select>
            {errors.subjectId && <p className="text-xs text-red-500 mt-1">{errors.subjectId.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Причина *</label>
            <select {...register('reason')} className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 bg-white">
              <option value="">Выберите причину</option>
              <option value="illness">Болезнь</option>
              <option value="family">Семейные обстоятельства</option>
              <option value="official">Официальное мероприятие</option>
              <option value="other">Другое</option>
            </select>
            {errors.reason && <p className="text-xs text-red-500 mt-1">{errors.reason.message}</p>}
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1">Комментарий</label>
            <textarea {...register('comment')} rows={3} placeholder="Дополнительная информация..." className="w-full border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-200 resize-none" />
          </div>
          <div className="flex gap-2 pt-1">
            <button type="button" onClick={() => { setAbsenceOpen(false); reset(); }} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm text-gray-600 hover:bg-gray-50">Отмена</button>
            <button type="submit" className="flex-1 py-2 bg-blue-600 rounded-xl text-sm text-white font-medium hover:bg-blue-700">Отправить</button>
          </div>
        </form>
      </Modal>

      {/* Certificate modal */}
      <Modal open={certOpen} onClose={() => setCertOpen(false)} title="Запросить справку" size="sm">
        <div className="space-y-3">
          <p className="text-sm text-gray-600">Выберите тип справки, которую хотите запросить:</p>
          {[
            { label: 'Справка о посещаемости', sub: 'Подтверждение посещения за семестр' },
            { label: 'Справка о пропуске',     sub: 'Подтверждение конкретного пропуска' },
            { label: 'Справка для деканата',   sub: 'Официальный документ для деканата'  },
          ].map((opt) => (
            <button
              key={opt.label}
              onClick={() => { addToast(`Запрос «${opt.label}» отправлен`, 'success'); setCertOpen(false); }}
              className="w-full flex items-start gap-3 px-4 py-3 border border-gray-200 rounded-xl hover:bg-blue-50 hover:border-blue-200 text-left transition-colors"
            >
              <div>
                <p className="text-sm font-medium text-gray-800">{opt.label}</p>
                <p className="text-xs text-gray-400">{opt.sub}</p>
              </div>
              <ChevronRight size={14} className="text-gray-300 ml-auto mt-0.5 shrink-0" />
            </button>
          ))}
        </div>
      </Modal>
    </div>
  );
}
