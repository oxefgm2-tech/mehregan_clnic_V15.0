import React, { useState } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';

interface CollapsibleCardProps {
  id?: string;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  icon?: React.ReactNode;
  badge?: React.ReactNode;
  headerActions?: React.ReactNode;
  children: React.ReactNode;
  defaultExpanded?: boolean;
  className?: string;
  headerClassName?: string;
  bodyClassName?: string;
  isCollapsible?: boolean;
  onToggle?: (expanded: boolean) => void;
}

export const CollapsibleCard: React.FC<CollapsibleCardProps> = ({
  id,
  title,
  subtitle,
  icon,
  badge,
  headerActions,
  children,
  defaultExpanded = true,
  className = '',
  headerClassName = '',
  bodyClassName = '',
  isCollapsible = true,
  onToggle,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const handleToggle = () => {
    if (!isCollapsible) return;
    const next = !isExpanded;
    setIsExpanded(next);
    if (onToggle) onToggle(next);
  };

  return (
    <div
      id={id}
      className={`bg-white rounded-3xl border border-[#E6E9DF] shadow-xs transition-all duration-200 overflow-hidden ${className}`}
    >
      {/* Header Bar */}
      <div
        onClick={handleToggle}
        className={`p-4 sm:p-5 flex items-center justify-between gap-3 ${
          isCollapsible ? 'cursor-pointer select-none hover:bg-[#F7F8F3]/60' : ''
        } transition-colors ${headerClassName}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          {icon && (
            <div className="w-9 h-9 rounded-2xl bg-[#D4E0CD]/40 text-[#2D3A27] flex items-center justify-center shrink-0">
              {icon}
            </div>
          )}
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="text-sm font-black text-[#2D3A27] tracking-tight">{title}</h3>
              {badge}
            </div>
            {subtitle && (
              <p className="text-xs text-[#5C7457] mt-0.5 truncate font-medium">{subtitle}</p>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0" onClick={(e) => e.stopPropagation()}>
          {headerActions}
          {isCollapsible && (
            <button
              type="button"
              onClick={handleToggle}
              className="p-1.5 rounded-xl text-[#5C7457] hover:text-[#2D3A27] hover:bg-[#D4E0CD]/30 transition-all cursor-pointer"
              title={isExpanded ? 'جمع‌کردن و بستن پنل' : 'باز کردن و نمایش پنل'}
              aria-expanded={isExpanded}
            >
              {isExpanded ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>
          )}
        </div>
      </div>

      {/* Collapsible Body */}
      {isExpanded && (
        <div
          className={`border-t border-[#E6E9DF] p-4 sm:p-5 animate-in fade-in-50 duration-200 ${bodyClassName}`}
        >
          {children}
        </div>
      )}
    </div>
  );
};
