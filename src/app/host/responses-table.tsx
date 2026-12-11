'use client';

import {
  createColumnHelper,
  tableFeatures,
  useTable,
} from '@tanstack/react-table';
import type { HostRow } from '@/lib/responses';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';

const features = tableFeatures({});
const helper = createColumnHelper<typeof features, HostRow>();
const columns = helper.columns([
  helper.accessor('name', {
    header: 'Guest',
    cell: ({ row }) => (
      <>
        {row.original.name}
        {row.original.isWalkIn && (
          <span className="ml-2 text-sm text-primary">walk-in</span>
        )}
      </>
    ),
  }),
  helper.accessor('attending', {
    header: 'Response',
    cell: ({ getValue }) => {
      const attending = getValue();
      if (attending === null) {
        return <span className="text-muted-foreground">No reply</span>;
      }
      return attending ? 'Attending' : 'Not attending';
    },
  }),
  helper.accessor('dietaryNote', {
    header: 'Dietary note',
    cell: ({ getValue }) => (
      <span className="text-foreground/80">{getValue()}</span>
    ),
  }),
  helper.accessor('wish', {
    header: 'Message',
    cell: ({ getValue }) => (
      <span className="text-foreground/80">{getValue()}</span>
    ),
  }),
]);

export function ResponsesTable({ rows }: { rows: HostRow[] }) {
  const table = useTable({
    features,
    columns,
    data: rows,
    getRowId: row => row.id,
  });

  return (
    <Table className="min-w-[40rem]">
      <TableHeader>
        {table.getHeaderGroups().map(group => (
          <TableRow key={group.id}>
            {group.headers.map(header => (
              <TableHead
                key={header.id}
                className="font-normal text-muted-foreground"
              >
                {header.isPlaceholder ? null : (
                  <table.FlexRender header={header} />
                )}
              </TableHead>
            ))}
          </TableRow>
        ))}
      </TableHeader>
      <TableBody>
        {table.getRowModel().rows.map(row => (
          <TableRow key={row.id}>
            {row.getAllCells().map(cell => (
              <TableCell
                key={cell.id}
                className="py-3 align-top text-base whitespace-normal"
              >
                <table.FlexRender cell={cell} />
              </TableCell>
            ))}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
