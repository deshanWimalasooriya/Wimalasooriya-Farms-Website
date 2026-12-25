export function DataTable({ columns = [], data = [], emptyMessage = 'No records found.', renderRow }) {
  if (!data || data.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-[#525856] dark:text-white/55">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="bg-[#EEF5F1] dark:bg-white/[0.03] border-b border-[#DCE6E0] dark:border-[#1E3529] text-[#4B5E54] dark:text-white/60 uppercase tracking-[0.12em] text-[11px]">
            {columns.map((col) => (
              <th
                key={col.key || col.label}
                className={`py-3 px-3 font-semibold ${col.align === 'right' ? 'text-right' : ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#DCE6E0] dark:divide-[#1E3529]">
          {data.map((row, idx) => renderRow(row, idx))}
        </tbody>
      </table>
    </div>
  );
}
