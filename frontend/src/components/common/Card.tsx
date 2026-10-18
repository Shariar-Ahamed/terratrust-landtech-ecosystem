import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
}

export const Card: React.FC<CardProps> = ({
  children,
  className = '',
  title,
  subtitle,
  action
}) => {
  return (
    <div className={`bg-white border border-[#CFE0D5] rounded-xl shadow-xs overflow-hidden ${className}`}>
      {(title || action) && (
        <div className="px-4 sm:px-5 py-3 sm:py-3.5 bg-[#FAFDFB] border-b border-[#CFE0D5] flex flex-wrap sm:flex-nowrap items-center justify-between gap-2.5">
          <div className="border-l-3 border-[#115E39] pl-2.5 min-w-0">
            {title && <div className="font-bold text-[#1C2E24] text-sm sm:text-base leading-snug">{title}</div>}
            {subtitle && <div className="text-xs text-[#526659] mt-0.5 font-medium">{subtitle}</div>}
          </div>
          {action && <div className="w-full sm:w-auto shrink-0 max-w-full overflow-hidden">{action}</div>}
        </div>
      )}
      <div className="p-3.5 sm:p-5">{children}</div>
    </div>
  );
};
