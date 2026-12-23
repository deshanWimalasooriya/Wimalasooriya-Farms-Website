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
          <tr className="bg-[#F3F4F2] dark:bg-white/[0.03] border-b border-[#E3E7E1] dark:border-white/10 text-[#525856] dark:text-white/55 uppercase tracking-[0.12em] text-[11px]">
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
        <tbody className="divide-y divide-[#E3E7E1] dark:divide-white/10">
          {data.map((row, idx) => renderRow(row, idx))}
        </tbody>
      </table>
    </div>
  );
}
