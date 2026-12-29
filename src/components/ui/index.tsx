/** Small building blocks shared by all pages. */
import { Link, type LinkProps } from "@tanstack/react-router";
import type { ComponentProps, ReactNode } from "react";
import type { IconType } from "react-icons";
import type { ThemeConfig } from "react-select";
import styles from "./ui.module.css";

type Look = "primary" | "quiet" | "danger";

type ButtonProps = ComponentProps<"button"> & { icon?: IconType; look?: Look };

export function Button({
  icon: Icon,
  look = "primary",
  children,
  ...props
}: ButtonProps) {
  return (
    <button type="button" className={styles.button} data-look={look} {...props}>
      {Icon && <Icon aria-hidden />}
      <span>{children}</span>
    </button>
  );
}

type ButtonLinkProps = {
  to: LinkProps["to"];
  look?: Look;
  children: ReactNode;
};

export function ButtonLink({ to, look = "primary", children }: ButtonLinkProps) {
  return (
    <Link to={to} className={styles.button} data-look={look}>
      {children}
    </Link>
  );
}

type InputProps = ComponentProps<"input"> & { label?: string; hint?: string };

export function Input({ label, hint, ...props }: InputProps) {
  return (
    <label className={styles.input}>
      {label}
      <input {...props} />
      {hint && <small>{hint}</small>}
    </label>
  );
}

type TabsProps<T extends string> = {
  tabs: { value: T; label: string }[];
  active: T;
  onSelect: (value: T) => void;
  /** "pills" is for tabs inside another tab. */
  look?: "line" | "pills";
};

export function Tabs<T extends string>({
  tabs,
  active,
  onSelect,
  look = "line",
}: TabsProps<T>) {
  return (
    <nav className={styles.tabs} data-look={look}>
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

export const Logo = () => (
  <span className={styles.logo}>
    <img src="/favicon.svg" alt="" width={32} height={32} />
    Formion
  </span>
);

/** Gives react-select the colors of the other inputs. */
export const selectTheme: ThemeConfig = (theme) => ({
  ...theme,
  borderRadius: 8,
  spacing: { ...theme.spacing, controlHeight: 44 },
  colors: {
    ...theme.colors,
    primary: "var(--blue)",
    primary25: "var(--blue-light)",
    primary50: "var(--blue-light)",
    neutral20: "#a3a3b0",
    neutral80: "var(--ink)",
  },
});
