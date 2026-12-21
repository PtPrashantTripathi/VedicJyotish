import type { ReactNode } from "react";

export default function ReportTable({
    label,
    columns,
    rows,
}: {
    label: string;
    columns: string[];
    rows: ReactNode[][];
}) {
    return (
        <div
            className="kundli-table overflow-x-auto rounded-xl"
            role="region"
            aria-label={label}
            tabIndex={0}>
            <table aria-label={label}>
                <thead>
                    <tr>
                        {columns.map(column => (
                            <th key={column} scope="col">
                                {column}
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {rows.map(([heading, ...cells]) => (
                        <tr key={String(heading)}>
                            <th
                                scope="row"
                                className="px-3 py-2 text-left text-sm font-semibold">
                                {heading}
                            </th>
                            {cells.map((cell, index) => (
                                <td key={index}>{cell}</td>
                            ))}
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}
