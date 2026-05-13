import type {
  Subject,
  Task,
  AttendanceDay,
  SubjectAttendance,
  GpaPoint,
  SubjectPerformance,
  ScatterPoint,
  Goal,
  Achievement,
} from './types';

export const subjects: Subject[] = [
  {
    id: 'math',
    name: 'Математика',
    teacher: 'Иванова О. С.',
    iconLabel: '√x',
    iconBg: 'bg-blue-100',
    iconColor: 'text-blue-600',
    grade: 84,
    attendance: 88,
    tasksCompleted: 7,
    tasksTotal: 10,
    progress: 75,
    status: 'good',
    color: '#3B82F6',
    nextClass: { day: 'Завтра', time: '10:00', room: 'Ауд. 204' },
    sparkline: [72, 75, 78, 74, 80, 82, 84, 81, 84],
    schedule: [
      { day: 'Вт', time: '10:00 – 11:30', room: 'Ауд. 204' },
      { day: 'Чт', time: '10:00 – 11:30', room: 'Ауд. 204' },
    ],
    deadlines: [
      { id: 'd1', title: 'Домашняя работа №5', type: 'ДЗ', date: '15 мая', color: 'blue' },
      { id: 'd2', title: 'Контрольная работа №2', type: 'КР', date: '21 мая', color: 'orange' },
      { id: 'd3', title: 'Тест по темам 4–6', type: 'Тест', date: '28 мая', color: 'purple' },
    ],
    recommendation: 'Попробуйте углубиться в тему рядов Тейлора — это поможет на следующей контрольной работе.',
  },
  {
    id: 'db',
    name: 'Базы данных',
    teacher: 'Петров Д. А.',
    iconLabel: '🗄',
    iconBg: 'bg-purple-100',
    iconColor: 'text-purple-600',
    grade: 72,
    attendance: 72,
    tasksCompleted: 6,
    tasksTotal: 10,
    progress: 60,
    status: 'warning',
    color: '#8B5CF6',
    nextClass: { day: 'Пт, 17 мая', time: '14:30', room: 'Ауд. 301' },
    sparkline: [65, 68, 70, 67, 72, 69, 71, 72, 72],
    schedule: [
      { day: 'Пн', time: '14:00 – 15:30', room: 'Ауд. 301' },
      { day: 'Пт', time: '14:30 – 16:00', room: 'Ауд. 301' },
    ],
    deadlines: [
      { id: 'd4', title: 'Нормализация БД', type: 'ДЗ', date: '17 мая', color: 'purple' },
      { id: 'd5', title: 'Курсовой проект', type: 'КП', date: '30 мая', color: 'orange' },
    ],
    recommendation: 'Уделите внимание теме индексирования — в курсовом это будет ключевым разделом.',
  },
  {
    id: 'web',
    name: 'Веб-разработка',
    teacher: 'Смирнов И. В.',
    iconLabel: '</>',
    iconBg: 'bg-green-100',
    iconColor: 'text-green-600',
    grade: 91,
    attendance: 92,
    tasksCompleted: 9,
    tasksTotal: 10,
    progress: 85,
    status: 'excellent',
    color: '#22C55E',
    nextClass: { day: 'Ср, 15 мая', time: '11:20', room: 'Ааб. 3' },
    sparkline: [80, 83, 85, 87, 88, 89, 90, 91, 91],
    schedule: [
      { day: 'Ср', time: '11:20 – 12:50', room: 'Ааб. 3' },
      { day: 'Пт', time: '09:00 – 10:30', room: 'Ааб. 3' },
    ],
    deadlines: [
      { id: 'd6', title: 'Редизайн главной страницы', type: 'ПР', date: '15 мая', color: 'green' },
    ],
    recommendation: 'Отличная работа! Попробуйте добавить анимации в финальный проект.',
  },
  {
    id: 'english',
    name: 'Английский',
    teacher: 'Кузнецова М. А.',
    iconLabel: 'EN',
    iconBg: 'bg-rose-100',
    iconColor: 'text-rose-600',
    grade: 68,
    attendance: 65,
    tasksCompleted: 5,
    tasksTotal: 10,
    progress: 50,
    status: 'risk',
    color: '#F43F5E',
    nextClass: { day: 'Пн, 13 мая', time: '09:00', room: 'Ауд. 105' },
    sparkline: [60, 62, 64, 60, 65, 63, 67, 68, 68],
    schedule: [
      { day: 'Пн', time: '09:00 – 10:30', room: 'Ауд. 105' },
      { day: 'Ср', time: '09:00 – 10:30', room: 'Ауд. 105' },
    ],
    deadlines: [
      { id: 'd7', title: 'Эссе: Technology in education', type: 'Эссе', date: '13 мая', color: 'red' },
      { id: 'd8', title: 'Тест Grammar B2', type: 'Тест', date: '20 мая', color: 'orange' },
    ],
    recommendation: 'Посещаемость ниже минимального порога. Не пропускайте занятия, чтобы сохранить зачёт.',
  },
  {
    id: 'networks',
    name: 'Сети',
    teacher: 'Волков С. П.',
    iconLabel: '🌐',
    iconBg: 'bg-cyan-100',
    iconColor: 'text-cyan-600',
    grade: 76,
    attendance: 80,
    tasksCompleted: 7,
    tasksTotal: 10,
    progress: 65,
    status: 'stable',
    color: '#06B6D4',
    nextClass: { day: 'Вт, 14 мая', time: '13:40', room: 'Ауд. 208' },
    sparkline: [70, 72, 74, 73, 75, 76, 75, 76, 76],
    schedule: [
      { day: 'Вт', time: '13:40 – 15:10', room: 'Ауд. 208' },
      { day: 'Чт', time: '13:40 – 15:10', room: 'Ауд. 208' },
    ],
    deadlines: [
      { id: 'd9', title: 'Лабораторная №3', type: 'ЛР', date: '19 мая', color: 'cyan' },
    ],
    recommendation: 'Хороший прогресс. Обратите внимание на протоколы маршрутизации перед следующей лабораторной.',
  },
  {
    id: 'algo',
    name: 'Алгоритмы',
    teacher: 'Тарасов А. Н.',
    iconLabel: '{}',
    iconBg: 'bg-orange-100',
    iconColor: 'text-orange-600',
    grade: 81,
    attendance: 85,
    tasksCompleted: 8,
    tasksTotal: 10,
    progress: 70,
    status: 'good',
    color: '#F97316',
    nextClass: { day: 'Чт, 16 мая', time: '15:10', room: 'Ауд. 305' },
    sparkline: [73, 75, 77, 78, 79, 80, 81, 80, 81],
    schedule: [
      { day: 'Вт', time: '15:10 – 16:40', room: 'Ауд. 305' },
      { day: 'Чт', time: '15:10 – 16:40', room: 'Ауд. 305' },
    ],
    deadlines: [
      { id: 'd10', title: 'Реализовать сортировку Хоара', type: 'ДЗ', date: '19 мая', color: 'orange' },
      { id: 'd11', title: 'Семестровый проект', type: 'СП', date: '1 июня', color: 'purple' },
    ],
    recommendation: 'Попробуйте решить задачи по динамическому программированию — это частая тема на экзамене.',
  },
];

export const tasks: Task[] = [
  // Urgent
  {
    id: 't1', subjectId: 'math', subjectName: 'Математика',
    subjectIconBg: 'bg-blue-100', subjectIconLabel: '√x', subjectIconColor: 'text-blue-600',
    title: '№7. Интегралы и их применение',
    deadline: '2024-05-13', deadlineDisplay: 'Срок: сегодня, 23:59',
    status: 'urgent', files: 2,
  },
  {
    id: 't2', subjectId: 'english', subjectName: 'Английский',
    subjectIconBg: 'bg-rose-100', subjectIconLabel: 'EN', subjectIconColor: 'text-rose-600',
    title: 'Эссе: Technology in education',
    deadline: '2024-05-13', deadlineDisplay: 'Срок: сегодня, 23:59',
    status: 'urgent', files: 1,
  },
  {
    id: 't3', subjectId: 'web', subjectName: 'Веб-разработка',
    subjectIconBg: 'bg-green-100', subjectIconLabel: '§', subjectIconColor: 'text-green-600',
    title: 'Редизайн главной страницы',
    deadline: '2024-05-14', deadlineDisplay: 'Срок: завтра, 12:00',
    status: 'urgent', files: 3,
  },
  // In progress
  {
    id: 't4', subjectId: 'db', subjectName: 'Базы данных',
    subjectIconBg: 'bg-purple-100', subjectIconLabel: '🗄', subjectIconColor: 'text-purple-600',
    title: 'Нормализация БД (1НФ – 3НФ)',
    deadline: '2024-05-17', deadlineDisplay: 'Срок: 17 мая, пт',
    status: 'in-progress', files: 2,
  },
  {
    id: 't5', subjectId: 'algo', subjectName: 'Алгоритмы',
    subjectIconBg: 'bg-orange-100', subjectIconLabel: '{}', subjectIconColor: 'text-orange-600',
    title: 'Реализовать сортировку Хоара',
    deadline: '2024-05-19', deadlineDisplay: 'Срок: 19 мая, вс',
    status: 'in-progress', files: 1,
  },
  {
    id: 't6', subjectId: 'networks', subjectName: 'Физика',
    subjectIconBg: 'bg-cyan-100', subjectIconLabel: '⚡', subjectIconColor: 'text-cyan-600',
    title: 'Лабораторная работа №4',
    deadline: '2024-05-20', deadlineDisplay: 'Срок: 20 мая, пн',
    status: 'in-progress', files: 2,
  },
  // Planned
  {
    id: 't7', subjectId: 'history', subjectName: 'История',
    subjectIconBg: 'bg-amber-100', subjectIconLabel: '📜', subjectIconColor: 'text-amber-600',
    title: 'Реферат: Эпоха Просвещения',
    deadline: '2024-05-24', deadlineDisplay: 'Срок: 24 мая, пт',
    status: 'planned', files: 1,
  },
  {
    id: 't8', subjectId: 'psychology', subjectName: 'Психология',
    subjectIconBg: 'bg-pink-100', subjectIconLabel: '🧠', subjectIconColor: 'text-pink-600',
    title: 'Тест: Когнитивные процессы',
    deadline: '2024-05-26', deadlineDisplay: 'Срок: 26 мая, вс',
    status: 'planned', files: 0,
  },
  // Submitted
  {
    id: 't9', subjectId: 'math', subjectName: 'Математика',
    subjectIconBg: 'bg-blue-100', subjectIconLabel: '√x', subjectIconColor: 'text-blue-600',
    title: '№6. Дифференциальные уравнения',
    deadline: '2024-05-10', deadlineDisplay: 'Сдано: 10 мая, 18:42',
    status: 'submitted', files: 2, submittedAt: '10 мая, 18:42',
  },
  {
    id: 't10', subjectId: 'economics', subjectName: 'Экономика',
    subjectIconBg: 'bg-emerald-100', subjectIconLabel: '📊', subjectIconColor: 'text-emerald-600',
    title: 'Анализ рынка труда',
    deadline: '2024-05-08', deadlineDisplay: 'Сдано: 8 мая, 21:15',
    status: 'submitted', files: 1, submittedAt: '8 мая, 21:15',
  },
  {
    id: 't11', subjectId: 'philosophy', subjectName: 'Философия',
    subjectIconBg: 'bg-violet-100', subjectIconLabel: '💡', subjectIconColor: 'text-violet-600',
    title: 'Эссе: Свобода и ответственность',
    deadline: '2024-05-05', deadlineDisplay: 'Сдано: 5 мая, 16:10',
    status: 'submitted', files: 1, submittedAt: '5 мая, 16:10',
  },
];

export const attendanceDays: AttendanceDay[] = [
  // April 29–30
  { date: '2024-04-29', status: 'present' },
  { date: '2024-04-30', status: 'present' },
  // May 1–5
  { date: '2024-05-01', status: 'present' },
  { date: '2024-05-02', status: 'present' },
  { date: '2024-05-03', status: 'present' },
  { date: '2024-05-04', status: 'weekend' },
  { date: '2024-05-05', status: 'weekend' },
  // May 6–12
  { date: '2024-05-06', status: 'present' },
  { date: '2024-05-07', status: 'present' },
  { date: '2024-05-08', status: 'present' },
  { date: '2024-05-09', status: 'absent' },
  { date: '2024-05-10', status: 'present' },
  { date: '2024-05-11', status: 'weekend' },
  { date: '2024-05-12', status: 'weekend' },
  // May 13–19 (current week)
  { date: '2024-05-13', status: 'present' },
  { date: '2024-05-14', status: 'late' },
  { date: '2024-05-15', status: 'present' },
  { date: '2024-05-16', status: 'present' },
  { date: '2024-05-17', status: 'present' },
  { date: '2024-05-18', status: 'weekend' },
  { date: '2024-05-19', status: 'weekend' },
  // May 20–26
  { date: '2024-05-20', status: 'future' },
  { date: '2024-05-21', status: 'future' },
  { date: '2024-05-22', status: 'future' },
  { date: '2024-05-23', status: 'future' },
  { date: '2024-05-24', status: 'future' },
  { date: '2024-05-25', status: 'weekend' },
  { date: '2024-05-26', status: 'weekend' },
  // May 27–31
  { date: '2024-05-27', status: 'future' },
  { date: '2024-05-28', status: 'future' },
  { date: '2024-05-29', status: 'future' },
  { date: '2024-05-30', status: 'future' },
  { date: '2024-05-31', status: 'future' },
];

export const subjectAttendance: SubjectAttendance[] = [
  {
    subjectId: 'math', subjectName: 'Математика', teacher: 'Иванова Е. С.',
    iconBg: 'bg-blue-100', iconLabel: '√x', iconColor: 'text-blue-600',
    totalClasses: 18, attended: 16, missed: 1, late: 0, percentage: 89,
  },
  {
    subjectId: 'db', subjectName: 'Базы данных', teacher: 'Петров М. А.',
    iconBg: 'bg-purple-100', iconLabel: '🗄', iconColor: 'text-purple-600',
    totalClasses: 16, attended: 13, missed: 1, late: 2, percentage: 81,
  },
  {
    subjectId: 'web', subjectName: 'Веб-разработка', teacher: 'Смирнов Д. В.',
    iconBg: 'bg-green-100', iconLabel: '</>', iconColor: 'text-green-600',
    totalClasses: 18, attended: 15, missed: 0, late: 1, percentage: 94,
  },
  {
    subjectId: 'english', subjectName: 'Английский язык', teacher: 'Кузнецова А. Н.',
    iconBg: 'bg-rose-100', iconLabel: 'EN', iconColor: 'text-rose-600',
    totalClasses: 16, attended: 11, missed: 2, late: 0, percentage: 69,
  },
  {
    subjectId: 'algo', subjectName: 'Алгоритмы', teacher: 'Волков И. А.',
    iconBg: 'bg-orange-100', iconLabel: '{}', iconColor: 'text-orange-600',
    totalClasses: 16, attended: 13, missed: 0, late: 0, percentage: 81,
  },
];

export const gpaHistory: GpaPoint[] = [
  { month: 'Янв', gpa: 2.95 },
  { month: 'Фев', gpa: 3.10 },
  { month: 'Мар', gpa: 3.25 },
  { month: 'Апр', gpa: 3.42 },
  { month: 'Май', gpa: 3.55 },
  { month: 'Июн', gpa: 3.78 },
];

export const subjectPerformance: SubjectPerformance[] = [
  { name: 'Математика', value: 92, color: '#3B82F6' },
  { name: 'Алгоритмы', value: 81, color: '#F97316' },
  { name: 'Базы данных', value: 72, color: '#8B5CF6' },
  { name: 'Английский', value: 68, color: '#F43F5E' },
  { name: 'Веб-разработка', value: 91, color: '#22C55E' },
  { name: 'Сети', value: 76, color: '#06B6D4' },
];

export const scatterData: ScatterPoint[] = [
  { attendance: 45, gpa: 1.8 },
  { attendance: 55, gpa: 2.1 },
  { attendance: 60, gpa: 2.4 },
  { attendance: 65, gpa: 2.5 },
  { attendance: 70, gpa: 2.8 },
  { attendance: 72, gpa: 3.0 },
  { attendance: 75, gpa: 3.1 },
  { attendance: 78, gpa: 3.2 },
  { attendance: 80, gpa: 3.4 },
  { attendance: 83, gpa: 3.5 },
  { attendance: 85, gpa: 3.6 },
  { attendance: 88, gpa: 3.7 },
  { attendance: 90, gpa: 3.8 },
  { attendance: 92, gpa: 3.9 },
  { attendance: 95, gpa: 4.0 },
  { attendance: 86, gpa: 3.78, isUser: true },
];

export const semesterGoals: Goal[] = [
  { id: 'g1', title: 'Повысить средний балл до 85%', current: 78, target: 85, unit: '%', icon: '📈', color: '#3B82F6' },
  { id: 'g2', title: 'Закрыть все долги до экзаменационной сессии', current: 75, target: 100, unit: '%', icon: '✅', color: '#8B5CF6' },
  { id: 'g3', title: 'Участвовать в 2+ мероприятиях колледжа', current: 50, target: 100, unit: '%', icon: '🏆', color: '#F97316' },
];

export const achievements: Achievement[] = [
  { id: 'a1', title: 'Отличник', date: 'Получен 15.10.2023', icon: '⭐', color: '#8B5CF6' },
  { id: 'a2', title: 'Активный студент', date: 'Получен 01.11.2023', icon: '✅', color: '#22C55E' },
  { id: 'a3', title: 'Гуру кода', date: 'Получен 20.12.2023', icon: '</>', color: '#3B82F6' },
  { id: 'a4', title: 'Посещаемость', date: 'Получен 05.02.2024', icon: '📅', color: '#F97316' },
];

export const weeklyTrend = [68, 72, 75, 70, 80, 78, 82];
