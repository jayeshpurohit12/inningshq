export interface SelectOption<T extends string | number> {
  label: string;
  subtitle?: string;
  value: T;
}

export interface SelectModalProps<T extends string | number> {
  visible: boolean;
  title: string;
  options: SelectOption<T>[];
  selectedValue?: T | null;
  onSelect: (value: T) => void;
  onClose: () => void;
}
