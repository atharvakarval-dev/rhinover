import { ROW_ACTIONS } from '@/constants/data-table';
import '@tanstack/react-table';

declare module '@tanstack/react-table' {
  interface TableMeta<TData extends import('@tanstack/react-table').RowData> {
    onAction?: (row: TData, action: ROW_ACTIONS) => void;
  }
}
