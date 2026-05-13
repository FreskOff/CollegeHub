export type SubjectStatus = 'excellent' | 'good' | 'stable' | 'risk' | 'warning';

export interface SubjectDeadline {
  id: string;
  title: string;
  type: string;
  date: string;
  color: string;
}

export interface SubjectScheduleEntry {
  day: string;
  time: string;
  room: string;
}

export interface Subject {
  id: string;
  name: string;
  teacher: string;
  iconLabel: string;
  iconBg: string;
  iconColor: string;
  grade: number;
  attendance: number;
  tasksCompleted: number;
  tasksTotal: number;
  progress: number;
  status: SubjectStatus;
  color: string;
  nextClass: { day: string; time: string; room: string };
  sparkline: number[];
  schedule: SubjectScheduleEntry[];
  deadlines: SubjectDeadline[];
  recommendation: string;
}

export type TaskStatus = 'urgent' | 'in-progress' | 'planned' | 'submitted';

export interface Task {
  id: string;
  subjectId: string;
  subjectName: string;
  subjectIconBg: string;
  subjectIconLabel: string;
  subjectIconColor: string;
  title: string;
  deadline: string;
  deadlineDisplay: string;
  status: TaskStatus;
  files: number;
  submittedAt?: string;
  isNew?: boolean;
}

export type AttendanceStatus = 'present' | 'late' | 'absent' | 'excused' | 'weekend' | 'future';

export interface AttendanceDay {
  date: string;
  status: AttendanceStatus;
}

export interface SubjectAttendance {
  subjectId: string;
  subjectName: string;
  iconBg: string;
  iconLabel: string;
  iconColor: string;
  teacher: string;
  totalClasses: number;
  attended: number;
  missed: number;
  late: number;
  percentage: number;
}

export interface GpaPoint {
  month: string;
  gpa: number;
}

export interface SubjectPerformance {
  name: string;
  value: number;
  color: string;
}

export interface ScatterPoint {
  attendance: number;
  gpa: number;
  isUser?: boolean;
}

export interface Goal {
  id: string;
  title: string;
  current: number;
  target: number;
  unit: string;
  icon: string;
  color: string;
}

export interface Achievement {
  id: string;
  title: string;
  date: string;
  icon: string;
  color: string;
}
