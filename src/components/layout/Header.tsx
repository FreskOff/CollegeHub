'use client';

import { Bell, Calendar, ChevronDown, Search } from 'lucide-react';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showSearch?: boolean;
}

export default function Header({ title, subtitle, showSearch = false }: HeaderProps) {
  return (
    <div className="flex items-center justify-between px-8 py-5 bg-white border-b border-gray-100 shrink-0">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">{title}</h1>
        {subtitle && <p className="text-sm text-gray-400 mt-0.5">{subtitle}</p>}
      </div>

      <div className="flex items-center gap-3">
        {showSearch && (
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input
              type="text"
              placeholder="Поиск предметов, преподавателей..."
              className="pl-9 pr-4 py-2 text-sm bg-gray-50 border border-gray-100 rounded-lg w-64 focus:outline-none focus:ring-2 focus:ring-blue-100 focus:border-blue-300"
            />
          </div>
        )}

        <button className="relative p-2 rounded-lg hover:bg-gray-50 transition-colors">
          <Bell size={18} className="text-gray-500" />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 bg-blue-500 rounded-full" />
        </button>

        <button className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-600 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
          <Calendar size={14} className="text-gray-400" />
          Весенний семестр 2024
          <ChevronDown size={13} className="text-gray-400" />
        </button>
      </div>
    </div>
  );
}
