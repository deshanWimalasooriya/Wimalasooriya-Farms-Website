export function DataTable({ columns = [], data = [], emptyMessage = 'No records found.', renderRow }) {
  if (!data || data.length === 0) {
    return (
      <div className="py-10 text-center text-sm text-[#525856] dark:text-[#9CA3AF]">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left text-xs">
        <thead>
          <tr className="border-b border-[#E5E7E2] dark:border-[#262E2B] text-[#525856] dark:text-[#9CA3AF] uppercase tracking-wider text-[11px]">
            {columns.map((col) => (
              <th
                key={col.key || col.label}
                className={`py-3 pr-4 font-semibold ${col.align === 'right' ? 'text-right' : ''}`}
              >
                {col.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#E5E7E2] dark:divide-[#262E2B]">
          {data.map((row, idx) => renderRow(row, idx))}
        </tbody>
      </table>
    </div>
  );
}
