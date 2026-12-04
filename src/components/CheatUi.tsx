import React from 'react';

export const Section: React.FC<{ title: string; children: React.ReactNode }> = ({ title, children }) => (
  <section className="border-t border-slate-800 pt-4 first:border-t-0 first:pt-0">
    <h3 className="mb-2 text-xs font-bold uppercase tracking-wider text-amber-300/90">{title}</h3>
    <div className="space-y-2.5">{children}</div>
  </section>
);
