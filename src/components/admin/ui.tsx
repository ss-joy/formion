/** Small building blocks shared by the admin pages. */
import type { ComponentProps, ReactNode } from "react";
import type { IconType } from "react-icons";
import styles from "./ui.module.css";

type ButtonProps = ComponentProps<"button"> & { icon?: IconType };

export function Button({ icon: Icon, children, ...props }: ButtonProps) {
  return (
    <button type="button" className={styles.button} {...props}>
      {Icon && <Icon />}
      <span>{children}</span>
    </button>
  );
}

type InputProps = ComponentProps<"input"> & { label?: string };

export function Input({ label, ...props }: InputProps) {
  return (
    <label className={styles.input}>
      {label}
      <input {...props} />
    </label>
  );
}

type PageHeaderProps = { title: string; subtitle?: string; children?: ReactNode };

/** Page title, with an optional button on the right. */
export function PageHeader({ title, subtitle, children }: PageHeaderProps) {
  return (
    <>
      <header className={styles.header}>
        <div>
          <h1>{title}</h1>
          {subtitle && <p>{subtitle}</p>}
        </div>
        {children}
      </header>
      <hr className={styles.divider} />
    </>
  );
}

type TabsProps<T extends string> = {
  tabs: { value: T; label: string }[];
  active: T;
  onSelect: (value: T) => void;
};

export function Tabs<T extends string>({ tabs, active, onSelect }: TabsProps<T>) {
  return (
    <nav className={styles.tabs}>
      {tabs.map(({ value, label }) => (
        <button
          key={value}
          type="button"
          className={styles.tab}
          aria-current={value === active ? "page" : undefined}
          onClick={() => onSelect(value)}
        >
          {label}
        </button>
      ))}
    </nav>
  );
}

export const Logo = () => <span className={styles.logo}>Formion</span>;
