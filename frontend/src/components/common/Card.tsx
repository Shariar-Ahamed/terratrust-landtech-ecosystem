import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
  subtitle?: string;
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
        <div className="px-5 py-3.5 bg-[#FAFDFB] border-b border-[#CFE0D5] flex items-center justify-between">
          <div className="border-l-3 border-[#115E39] pl-2.5">
            {title && <h3 className="font-bold text-[#1C2E24] text-sm sm:text-base leading-snug">{title}</h3>}
            {subtitle && <p className="text-xs text-[#526659] mt-0.5 font-medium">{subtitle}</p>}
          </div>
          {action && <div>{action}</div>}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
};
