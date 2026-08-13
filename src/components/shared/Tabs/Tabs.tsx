import { useId, useState } from 'react';
import type { KeyboardEvent } from 'react';
import type { TabsProps } from './Tabs.types';

export function Tabs<TValue extends string = string>({
  className = '',
  defaultValue,
  items,
  onValueChange,
  value,
  'data-testid': dataTestId,
}: TabsProps<TValue>) {
  const id = useId();
  const firstEnabled = items.find((item) => !item.disabled)?.value;
  const [internalValue, setInternalValue] = useState<TValue | undefined>(
    defaultValue ?? firstEnabled
  );
  const selectedValue = value ?? internalValue;
  const selectedItem =
    items.find((item) => item.value === selectedValue) ?? items.find((item) => !item.disabled);

  const selectValue = (nextValue: TValue) => {
    setInternalValue(nextValue);
    onValueChange?.(nextValue);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLButtonElement>, currentIndex: number) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) {
      return;
    }

    event.preventDefault();
    const enabledItems = items
      .map((item, index) => ({ item, index }))
      .filter(({ item }) => !item.disabled);
    const enabledPosition = enabledItems.findIndex(({ index }) => index === currentIndex);
    const nextPosition =
      event.key === 'Home'
        ? 0
        : event.key === 'End'
          ? enabledItems.length - 1
          : event.key === 'ArrowRight'
            ? (enabledPosition + 1) % enabledItems.length
            : (enabledPosition - 1 + enabledItems.length) % enabledItems.length;
    const next = enabledItems[nextPosition];
    if (next) {
      selectValue(next.item.value);
    }
  };

  return (
    <div className={className} data-testid={dataTestId}>
      <div role="tablist" aria-orientation="horizontal" className="flex border-b border-gray-200">
        {items.map((item, index) => {
          const selected = item.value === selectedItem?.value;
          const tabId = `${id}-tab-${item.value}`;
          const panelId = `${id}-panel-${item.value}`;
          return (
            <button
              key={item.value}
              id={tabId}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={panelId}
              disabled={item.disabled}
              tabIndex={selected ? 0 : -1}
              className={`border-b-2 px-4 py-2 text-sm font-medium focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed disabled:text-gray-400 ${
                selected
                  ? 'border-blue-600 text-blue-700'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
              onClick={() => selectValue(item.value)}
              onKeyDown={(event) => handleKeyDown(event, index)}
            >
              {item.label}
            </button>
          );
        })}
      </div>
      {selectedItem && (
        <div
          id={`${id}-panel-${selectedItem.value}`}
          role="tabpanel"
          aria-labelledby={`${id}-tab-${selectedItem.value}`}
          className="py-4"
        >
          {selectedItem.content}
        </div>
      )}
    </div>
  );
}
