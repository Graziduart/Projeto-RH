import React from 'react';

interface ChartTooltipProps {
  active?: boolean;
  payload?: any[];
  label?: string;
  formatter?: (value: any, name: string) => [string, string];
  labelFormatter?: (label: string) => string;
}

export function ChartTooltip({ active, payload, label, formatter, labelFormatter }: ChartTooltipProps) {
  if (!active || !payload || !payload.length) {
    return null;
  }

  return (
    <div className="chart-tooltip">
      {label && (
        <div className="chart-tooltip-label">
          {labelFormatter ? labelFormatter(label) : label}
        </div>
      )}
      <div className="chart-tooltip-content">
        {payload.map((entry: any, index: number) => {
          const [formattedValue, formattedName] = formatter
            ? formatter(entry.value, entry.name)
            : [entry.value, entry.name];

          return (
            <div key={index} className="chart-tooltip-item">
              <div className="chart-tooltip-indicator" style={{ backgroundColor: entry.color }} />
              <div className="chart-tooltip-text">
                <span className="chart-tooltip-name">{formattedName}</span>
                <span className="chart-tooltip-value">{formattedValue}</span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}



