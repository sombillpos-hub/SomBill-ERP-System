import * as React from 'react'
import {
  flexRender, getCoreRowModel, getFilteredRowModel, getPaginationRowModel, getSortedRowModel, useReactTable,
  type ColumnDef, type SortingState, type RowSelectionState,
} from '@tanstack/react-table'
import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, ChevronsUpDown, Search } from 'lucide-react'
import { motion } from 'framer-motion'
import { cn } from '@billing/lib/utils'
import { Button, Input } from './primitives'
import { useT } from '@billing/i18n'
import { UniversalExportMenu } from '@/components/shared/ExportMenu'

export function DataTable<T extends object>({
  data, columns, searchPlaceholder, toolbar, pageSize = 10, onRowClick, exportName, selectable, bulkActions, dense,
}: {
  data: T[]; columns: ColumnDef<T, any>[]; searchPlaceholder?: string; toolbar?: React.ReactNode; pageSize?: number
  onRowClick?: (row: T) => void; exportName?: string; selectable?: boolean; bulkActions?: (rows: T[], clear: () => void) => React.ReactNode; dense?: boolean
}) {
  const t = useT()
  const [sorting, setSorting] = React.useState<SortingState>([])
  const [globalFilter, setGlobalFilter] = React.useState('')
  const [rowSelection, setRowSelection] = React.useState<RowSelectionState>({})

  const cols = React.useMemo<ColumnDef<T, any>[]>(() => {
    if (!selectable) return columns
    return [
      {
        id: '__select',
        header: ({ table }) => (
          <input type="checkbox" className="size-4 cursor-pointer accent-[#E94312]" checked={table.getIsAllPageRowsSelected()} onChange={table.getToggleAllPageRowsSelectedHandler()} />
        ),
        cell: ({ row }) => (
          <input type="checkbox" className="size-4 cursor-pointer accent-[#E94312]" checked={row.getIsSelected()} onClick={(e) => e.stopPropagation()} onChange={row.getToggleSelectedHandler()} />
        ),
        enableSorting: false,
        size: 36,
      },
      ...columns,
    ]
  }, [columns, selectable])

  const table = useReactTable({
    data, columns: cols,
    state: { sorting, globalFilter, rowSelection },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    onRowSelectionChange: setRowSelection,
    enableRowSelection: !!selectable,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageSize } },
  })

  const selected = table.getSelectedRowModel().rows.map((r) => r.original)
  const { pageIndex } = table.getState().pagination
  const total = table.getFilteredRowModel().rows.length

  return (
    <div className="slab overflow-hidden !p-0">
      <div className="flex flex-wrap items-center gap-2 border-b border-line p-4">
        <Input icon={<Search />} placeholder={searchPlaceholder ?? t('c.search')} value={globalFilter} onChange={(e) => setGlobalFilter(e.target.value)} className="w-full sm:w-72" />
        <div className="flex flex-1 flex-wrap items-center gap-2">{toolbar}</div>
        {selected.length > 0 && bulkActions && (
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="flex items-center gap-2 rounded-xl border border-accent/30 bg-accent/10 px-2 py-1">
            <span className="mono px-1 text-xs font-bold text-accent">{selected.length} {t('c.selected')}</span>
            {bulkActions(selected, () => setRowSelection({}))}
          </motion.div>
        )}
        {exportName && (
          <UniversalExportMenu
            filename={exportName}
            title={exportName.replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}
            subtitle="SomBill Subscription & Billing"
            getRows={() => table.getFilteredRowModel().rows.map((r) => r.original as Record<string, unknown>)}
          />
        )}
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[720px] border-separate border-spacing-0 text-sm">
          <thead>
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((h) => {
                  const sort = h.column.getIsSorted()
                  return (
                    <th
                      key={h.id}
                      style={{ width: h.column.columnDef.size !== 150 ? h.column.columnDef.size : undefined }}
                      className={cn('sticky top-0 z-10 border-b border-line bg-surface-3/80 px-4 py-3 text-left text-[11px] font-bold uppercase tracking-[.12em] text-muted backdrop-blur', h.column.getCanSort() && 'cursor-pointer select-none hover:text-fg')}
                      onClick={h.column.getToggleSortingHandler()}
                    >
                      <span className="inline-flex items-center gap-1">
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        {h.column.getCanSort() && (sort === 'asc' ? <ArrowUp className="size-3 text-accent" /> : sort === 'desc' ? <ArrowDown className="size-3 text-accent" /> : <ChevronsUpDown className="size-3 opacity-40" />)}
                      </span>
                    </th>
                  )
                })}
              </tr>
            ))}
          </thead>
          <tbody>
            {table.getRowModel().rows.map((row, i) => (
              <motion.tr
                key={row.id}
                initial={{ opacity: 0, x: -8 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.025 }}
                onClick={() => onRowClick?.(row.original)}
                className={cn('group transition-colors', onRowClick && 'cursor-pointer', row.getIsSelected() ? 'bg-accent/8' : 'hover:bg-surface-3/70')}
              >
                {row.getVisibleCells().map((cell, ci) => (
                  <td key={cell.id} className={cn('relative border-b border-line px-4 align-middle', dense ? 'py-2' : 'py-3')}>
                    {ci === 0 && <span className="absolute inset-y-2 left-0 w-[3px] rounded-r-full bg-brand-gradient opacity-0 transition-opacity group-hover:opacity-100" />}
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </motion.tr>
            ))}
            {!table.getRowModel().rows.length && (
              <tr><td colSpan={cols.length} className="px-4 py-14 text-center text-muted">{t('cmd.empty')}</td></tr>
            )}
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-muted">
        <span className="mono">
          {total === 0 ? 0 : pageIndex * table.getState().pagination.pageSize + 1}–{Math.min(total, (pageIndex + 1) * table.getState().pagination.pageSize)} {t('c.of')} {total} {t('c.rows')}
        </span>
        <div className="flex items-center gap-1">
          <Button size="icon-sm" variant="ghost" disabled={!table.getCanPreviousPage()} onClick={() => table.previousPage()}><ChevronLeft /></Button>
          {Array.from({ length: table.getPageCount() }).slice(0, 7).map((_, p) => (
            <button key={p} onClick={() => table.setPageIndex(p)} className={cn('mono size-8 rounded-lg text-xs font-bold transition cursor-pointer', p === pageIndex ? 'btn-3d' : 'hover:bg-surface-3 hover:text-fg')}>
              {p + 1}
            </button>
          ))}
          <Button size="icon-sm" variant="ghost" disabled={!table.getCanNextPage()} onClick={() => table.nextPage()}><ChevronRight /></Button>
        </div>
      </div>
    </div>
  )
}
