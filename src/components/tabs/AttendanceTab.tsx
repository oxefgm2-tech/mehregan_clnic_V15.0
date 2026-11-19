import React, { useState } from 'react';
import {
  Clock3,
  Wifi,
  UserCheck,
  CheckCircle2,
  Calendar,
  LogIn,
  LogOut,
  Smartphone,
  ShieldCheck,
  Radio,
} from 'lucide-react';
import { StaffAttendance, UserRole } from '../../types';

interface AttendanceTabProps {
  attendanceRecords: StaffAttendance[];
  onClockIn: (staffName: string, role: UserRole) => void;
  onClockOut: (recordId: string) => void;
}

export const AttendanceTab: React.FC<AttendanceTabProps> = ({
  attendanceRecords,
  onClockIn,
  onClockOut,
}) => {
  const [clinicWifiSsid] = useState('VetClinic-Staff-5G');
  const [isWifiConnected] = useState(true);
  const [newClockInName, setNewClockInName] = useState('دکتر علیرضا امینی');
  const [newClockInRole, setNewClockInRole] = useState<UserRole>('veterinarian');

  const handleManualClockIn = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClockInName) return;
    onClockIn(newClockInName, newClockInRole);
  };

  return (
    <div id="tab-attendance" className="space-y-6 animate-fadeIn pb-12" dir="rtl">
      {/* Top Banner: Concise & Clean */}
      <div className="bg-[#2D3A27] text-white rounded-3xl p-5 shadow-xs border border-[#4A6741] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
            <h2 className="text-base font-black text-white">سامانه تردد و حضور کادر کلینیک</h2>
          </div>
          <p className="text-xs text-[#D4E0CD]">
            ثبت خودکار ورود با اتصال به شبکه داخلی ({clinicWifiSsid})
          </p>
        </div>

        <div className="flex items-center gap-2 bg-black/25 px-3.5 py-2 rounded-2xl border border-white/10 text-xs">
          <Wifi className="w-4 h-4 text-emerald-400" title="وضعیت شبکه کلینیک" />
          <span className="font-mono text-emerald-300 font-bold">
            {isWifiConnected ? 'وای‌فای فعال' : 'آفلاین'}
          </span>
        </div>
      </div>

      {/* Manual Clock In Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E6E9DF] shadow-xs">
        <form onSubmit={handleManualClockIn} className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 flex-1">
            <label className="font-bold text-[#2D3A27] whitespace-nowrap">ثبت دستی شیفت:</label>
            <select
              value={newClockInName}
              onChange={(e) => {
                setNewClockInName(e.target.value);
                if (e.target.value.includes('دکتر')) setNewClockInRole('veterinarian');
                else if (e.target.value.includes('کمالی') || e.target.value.includes('منصوری')) setNewClockInRole('groomer');
                else if (e.target.value.includes('بیات')) setNewClockInRole('cashier');
                else setNewClockInRole('receptionist');
              }}
              className="bg-[#F7F8F3] border border-[#E6E9DF] rounded-xl px-3 py-2 text-[#2D3A27] font-bold focus:outline-none focus:ring-2 focus:ring-[#4A6741] cursor-pointer flex-1"
            >
              <option value="دکتر امین بیاتی">دکتر امین بیاتی (مدیر و جراح)</option>
              <option value="دکتر کیکاووس کیانی">دکتر کیکاووس کیانی (پزشک معالج)</option>
              <option value="دکتر عرفان">دکتر عرفان (پزشک معالج)</option>
              <option value="آقا مهدی">آقا مهدی (پذیرش)</option>
              <option value="آقای سهراب منصوری">آقای سهراب منصوری (گرومر)</option>
              <option value="سارا بیات">سارا بیات (صندوقدار)</option>
            </select>
          </div>

          <button
            type="submit"
            className="bg-[#4A6741] hover:bg-[#3D5535] active:scale-95 text-white font-black px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 shadow-xs cursor-pointer transition-all"
          >
            <UserCheck className="w-4 h-4" />
            <span>ثبت ورود</span>
          </button>
        </form>
      </div>

      {/* Attendance Records Grid - Concise with Icons & Hover Tooltips */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {attendanceRecords.map((att) => {
          const isPresent = att.status === 'present';
          return (
            <div
              key={att.id}
              className="bg-white rounded-3xl border border-[#E6E9DF] p-4 shadow-xs flex flex-col justify-between space-y-3 hover:border-[#4A6741]/60 transition-all group"
            >
              <div className="space-y-3">
                {/* Header Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#D4E0CD] text-[#2D3A27] flex items-center justify-center font-black text-xs">
                      {att.staffName.slice(0, 1)}
                    </div>
                    <div>
                      <h3 className="text-xs font-black text-[#2D3A27]">{att.staffName}</h3>
                      <span className="text-[10px] text-[#5C7457] font-medium">{att.role}</span>
                    </div>
                  </div>

                  <span
                    className={`text-[10px] font-black px-2.5 py-1 rounded-full ${
                      isPresent
                        ? 'bg-emerald-100 text-emerald-800'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                    title={isPresent ? 'پرسنل در حال حاضر داخل کلینیک حضور دارد' : 'شیفت کاری به پایان رسیده است'}
                  >
                    {isPresent ? 'حاضر' : 'پایان شیفت'}
                  </span>
                </div>

                {/* Concise Metrics with Icons and Hover Tooltips */}
                <div className="grid grid-cols-3 gap-2 p-2.5 bg-[#F7F8F3] rounded-2xl border border-[#E6E9DF] text-xs font-mono">
                  {/* Clock In */}
                  <div
                    className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-white border border-[#E6E9DF]"
                    title="ساعت ورود ثبت‌شده"
                  >
                    <div className="flex items-center gap-1 text-[10px] text-emerald-700 font-bold mb-0.5">
                      <LogIn className="w-3.5 h-3.5" />
                      <span>ورود</span>
                    </div>
                    <span className="font-black text-slate-800 text-[11px]">{att.clockInTime}</span>
                  </div>

                  {/* Clock Out */}
                  <div
                    className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-white border border-[#E6E9DF]"
                    title="ساعت خروج از کلینیک"
                  >
                    <div className="flex items-center gap-1 text-[10px] text-rose-700 font-bold mb-0.5">
                      <LogOut className="w-3.5 h-3.5" />
                      <span>خروج</span>
                    </div>
                    <span className="font-black text-slate-800 text-[11px]">{att.clockOutTime || '—'}</span>
                  </div>

                  {/* Method (Wi-Fi vs Manual) */}
                  <div
                    className="flex flex-col items-center justify-center p-1.5 rounded-xl bg-white border border-[#E6E9DF]"
                    title={att.deviceWifiSsid ? `ثبت هوشمند با اتصال وای‌فای (${att.deviceWifiSsid})` : 'ثبت دستی توسط مسئول شیفت'}
                  >
                    <div className="flex items-center gap-1 text-[10px] text-teal-700 font-bold mb-0.5">
                      {att.deviceWifiSsid ? <Wifi className="w-3.5 h-3.5" /> : <Clock3 className="w-3.5 h-3.5" />}
                      <span>شبکه</span>
                    </div>
                    <span className="text-[10px] text-slate-700 font-sans font-bold">
                      {att.deviceWifiSsid ? 'وای‌فای' : 'دستی'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Card Footer */}
              <div className="pt-2 border-t border-[#E6E9DF] flex items-center justify-between text-[11px]">
                <div className="flex items-center gap-1 text-[#5C7457] font-mono" title="تاریخ شیفت کاری">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>{att.date}</span>
                </div>

                {isPresent && (
                  <button
                    onClick={() => onClockOut(att.id)}
                    className="bg-[#F7F8F3] hover:bg-rose-50 hover:text-rose-700 hover:border-rose-200 border border-[#E6E9DF] text-[#2D3A27] text-[11px] font-bold py-1 px-2.5 rounded-xl transition-colors cursor-pointer"
                    title="پایان شیفت کاری این همکار"
                  >
                    ثبت خروج
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
