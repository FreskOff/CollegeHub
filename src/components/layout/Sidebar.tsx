'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Home,
  BookOpen,
  CheckSquare,
  Users,
  BarChart2,
  User,
  ChevronRight,
  Gem,
} from 'lucide-react';

const navItems = [
  { href: '/', label: 'Главная', icon: Home },
  { href: '/subjects', label: 'Предметы', icon: BookOpen },
  { href: '/tasks', label: 'Задания', icon: CheckSquare },
  { href: '/attendance', label: 'Посещаемость', icon: Users },
  { href: '/analytics', label: 'Аналитика', icon: BarChart2 },
  { href: '/profile', label: 'Профиль', icon: User },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="w-52 shrink-0 bg-white border-r border-gray-100 flex flex-col h-screen sticky top-0">
      {/* Logo */}
      <div className="px-5 py-5 flex items-center gap-2.5">
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shrink-0">
          <BookOpen size={16} className="text-white" />
        </div>
        <span className="font-bold text-gray-900 text-[17px] tracking-tight">CollegeHub</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-2 space-y-0.5">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = pathname === href || (href !== '/' && pathname.startsWith(href));
          return (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active
                  ? 'bg-blue-50 text-blue-600'
                  : 'text-gray-500 hover:bg-gray-50 hover:text-gray-800'
              }`}
            >
              <Icon size={18} />
              {label}
            </Link>
          );
        })}
      </nav>

      {/* User */}
      <div className="px-3 pb-4 space-y-3">
        <div className="flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-gray-50 cursor-pointer">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-indigo-500 flex items-center justify-center text-white text-xs font-bold shrink-0">
            АИ
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">Алексей Иванов</p>
            <p className="text-xs text-gray-400">Студент, 2 курс</p>
          </div>
          <ChevronRight size={14} className="text-gray-400 shrink-0" />
        </div>

        <div className="px-3 py-2 rounded-lg bg-gray-50">
          <div className="flex items-center justify-between mb-1.5">
            <div className="flex items-center gap-1.5">
              <Gem size={13} className="text-blue-500" />
              <span className="text-xs font-medium text-gray-600">Цели семестра</span>
            </div>
            <ChevronRight size={12} className="text-gray-400" />
          </div>
          <p className="text-xs text-gray-400 mb-1.5">Выполнено 60%</p>
          <div className="h-1.5 bg-gray-200 rounded-full">
            <div className="h-1.5 bg-blue-500 rounded-full" style={{ width: '60%' }} />
          </div>
        </div>
      </div>
    </aside>
  );
}
