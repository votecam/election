import React from 'react';

// Loading state for the reports pages: tiles, toolbar, table rows
const SkeletonLoader = ({ showStats = true }) => (
  <div className="w-full max-w-7xl mx-auto animate-pulse">
    {showStats && (
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="rounded-sm border border-gray-100 px-4 py-3">
            <div className="h-4 w-20 rounded bg-gray-200"></div>
            <div className="mt-2 h-7 w-12 rounded bg-gray-200"></div>
          </div>
        ))}
      </div>
    )}
    <div className="mb-4 flex items-center justify-between gap-3">
      <div className="flex gap-3">
        {[...Array(3)].map((_, i) => <div key={i} className="h-9 w-36 rounded-sm bg-gray-200"></div>)}
      </div>
      <div className="h-9 w-40 rounded-lg bg-gray-200"></div>
    </div>
    <div className="rounded-sm border border-gray-100">
      <div className="h-10 border-b border-gray-100"></div>
      {[...Array(6)].map((_, i) => (
        <div key={i} className="flex items-center gap-6 border-b border-gray-100 px-4 py-4 last:border-0">
          <div className="h-4 w-6 rounded bg-gray-200"></div>
          <div className="flex-1 space-y-2">
            <div className="h-4 w-1/3 rounded bg-gray-200"></div>
            <div className="h-3 w-1/2 rounded bg-gray-200"></div>
          </div>
          <div className="h-4 w-20 rounded bg-gray-200"></div>
          <div className="h-5 w-20 rounded-full bg-gray-200"></div>
          <div className="h-7 w-16 rounded-sm bg-gray-200"></div>
        </div>
      ))}
    </div>
  </div>
);

export default SkeletonLoader;
