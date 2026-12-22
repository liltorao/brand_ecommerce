import { Plus, Trash } from "@medusajs/icons";
import {
  Button,
  Container,
  Heading,
  IconButton,
  Input,
  Label,
  Text,
  Textarea,
} from "@medusajs/ui";
import { ReactNode } from "react";

// Small form building blocks for the store-content page. Not a route: Medusa
// admin only routes files named page.tsx.

export const Section = ({
  title,
  hint,
  children,
}: {
  title: string;
  hint?: string;
  children: ReactNode;
}) => (
  <Container className="divide-y p-0">
    <div className="px-6 py-4">
      <Heading level="h3">{title}</Heading>
      {hint && (
        <Text size="small" className="text-ui-fg-subtle">
          {hint}
        </Text>
      )}
    </div>
    <div className="flex flex-col gap-y-4 px-6 py-4">{children}</div>
  </Container>
);

export const TextField = ({
  label,
  value,
  onChange,
  maxLength,
  multiline,
}: {
  label?: string;
  value: string;
  onChange: (value: string) => void;
  maxLength?: number;
  multiline?: boolean;
}) => (
  <div className="flex flex-col gap-y-2">
    {label && <Label size="small">{label}</Label>}
    {multiline ? (
      <Textarea
        value={value}
        rows={3}
        maxLength={maxLength}
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
      />
    ) : (
      <Input
        value={value}
        maxLength={maxLength}
        aria-label={label}
        onChange={(e) => onChange(e.target.value)}
      />
    )}
  </div>
);

// Whole-đồng amount; empty means "no limit" where the field allows it.
export const AmountField = ({
  label,
  value,
  onChange,
  placeholder,
}: {
  label?: string;
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
}) => (
  <div className="flex flex-col gap-y-2">
    {label && <Label size="small">{label}</Label>}
    <Input
      type="number"
      min={0}
      step={1000}
      value={value ?? ""}
      placeholder={placeholder}
      aria-label={label ?? placeholder}
      onChange={(e) =>
        onChange(e.target.value === "" ? null : Math.round(Number(e.target.value)))
      }
    />
  </div>
);

// An editable list of rows. With `min === max` the rows are fixed and the
// add/remove controls are hidden.
export function ListEditor<T>({
  items,
  onChange,
  blank,
  min,
  max,
  addLabel,
  renderItem,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  blank: T;
  min: number;
  max: number;
  addLabel: string;
  renderItem: (item: T, update: (next: T) => void, index: number) => ReactNode;
}) {
  const fixed = min === max;

  return (
    <div className="flex flex-col gap-y-3">
      {items.map((item, index) => (
        <div key={index} className="flex items-start gap-x-2">
          <div className="flex-1">
            {renderItem(
              item,
              (next) => onChange(items.map((it, i) => (i === index ? next : it))),
              index
            )}
          </div>
          {!fixed && (
            <IconButton
              variant="transparent"
              aria-label="Xoá dòng"
              disabled={items.length <= min}
              onClick={() => onChange(items.filter((_, i) => i !== index))}
            >
              <Trash />
            </IconButton>
          )}
        </div>
      ))}
      {!fixed && (
        <div>
          <Button
            variant="secondary"
            size="small"
            disabled={items.length >= max}
            onClick={() => onChange([...items, blank])}
          >
            <Plus /> {addLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
