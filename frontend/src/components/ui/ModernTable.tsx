import React from 'react';
import './ModernTable.css';

export interface TableColumn<T = any> {
  key: string;
  label: string;
  render?: (item: T, index: number) => React.ReactNode;
  className?: string;
}

export interface ModernTableProps<T = any> {
  columns: TableColumn<T>[];
  data: T[];
  title?: string;
  count?: number;
  isLoading?: boolean;
  emptyMessage?: string;
  renderActions?: (item: T, index: number) => React.ReactNode;
  getRowKey?: (item: T, index: number) => string | number;
  className?: string;
  tableClassName?: string;
  rowClassName?: string;
}

export function ModernTable<T = any>({
  columns,
  data,
  title,
  count,
  isLoading = false,
  emptyMessage = 'Nenhum item encontrado',
  renderActions,
  getRowKey = (item: any, index: number) => item.id || index,
  className = '',
  tableClassName = '',
  rowClassName = '',
}: ModernTableProps<T>) {
  return (
    <div className={`modern-table-card ${className}`}>
      {(title || count !== undefined) && (
        <div className="modern-table-header">
          {title && <h2 className="modern-table-title">{title}</h2>}
          {count !== undefined && (
            <span className="modern-table-count">({count})</span>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="modern-table-loading">
          <div className="modern-table-spinner"></div>
          <p className="modern-table-loading-text">Carregando...</p>
        </div>
      ) : data.length === 0 ? (
        <div className="modern-table-empty">
          <p>{emptyMessage}</p>
        </div>
      ) : (
        <div className="modern-table-wrapper">
          <table className={`modern-table ${tableClassName}`}>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key}>{column.label}</th>
                ))}
                {renderActions && <th>Ações</th>}
              </tr>
            </thead>
            <tbody>
              {data.map((item, index) => (
                <tr
                  key={getRowKey(item, index)}
                  style={{ animationDelay: `${index * 0.05}s` }}
                  className={`modern-table-row ${rowClassName}`}
                >
                  {columns.map((column) => (
                    <td
                      key={column.key}
                      className={column.className}
                    >
                      {column.render
                        ? column.render(item, index)
                        : (item as any)[column.key]}
                    </td>
                  ))}
                  {renderActions && (
                    <td>
                      <div className="modern-table-actions">
                        {renderActions(item, index)}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}



