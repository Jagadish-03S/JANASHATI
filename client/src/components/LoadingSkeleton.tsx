import React from 'react';

export const LoadingSkeleton: React.FC<{ count?: number; height?: string }> = ({
  count = 3,
  height = 'h-24',
}) => {
  return (
    <div className="space-y-4 animate-pulse">
      {Array.from({ length: count }).map((_, idx) => (
        <div key={idx} className={`w-full bg-slate-200/80 rounded-xl ${height}`}></div>
      ))}
    </div>
  );
};

export const CardSkeleton: React.FC = () => {
  return (
    <div className="bg-white p-6 rounded-2xl border border-slate-200/70 shadow-sm animate-pulse space-y-4">
      <div className="h-5 w-2/3 bg-slate-200 rounded"></div>
      <div className="h-4 w-full bg-slate-200 rounded"></div>
      <div className="h-4 w-4/5 bg-slate-200 rounded"></div>
      <div className="pt-4 flex justify-between">
        <div className="h-8 w-24 bg-slate-200 rounded-lg"></div>
        <div className="h-8 w-20 bg-slate-200 rounded-lg"></div>
      </div>
    </div>
  );
};
