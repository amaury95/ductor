import type { ComponentType, SVGProps } from "react";

import { Display, Moon, Sun } from "@gravity-ui/icons";
import { buttonVariants, Dropdown, Label } from "@heroui/react";

import { useTheme, type Theme } from "@/hooks/useTheme";

const options: {
  id: Theme;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
}[] = [
  { id: "system", label: "Match device", icon: Display },
  { id: "light", label: "Light", icon: Sun },
  { id: "dark", label: "Dark", icon: Moon },
];

/** Top-bar menu to pick light, dark or the device's theme. */
export default function ThemeMenu() {
  const [theme, setTheme] = useTheme();
  const current = options.find((option) => option.id === theme)!;

  return (
    <Dropdown>
      {/* The trigger is itself a button: style it, don't nest a Button in it.
          inline-flex undoes the trigger's inline-block, which uncenters the icon. */}
      <Dropdown.Trigger
        aria-label={`Theme: ${current.label}`}
        className={buttonVariants({
          isIconOnly: true,
          variant: "ghost",
          className: "inline-flex max-md:size-12",
        })}
      >
        <current.icon className="max-md:size-6" />
      </Dropdown.Trigger>
      <Dropdown.Popover placement="bottom end">
        <Dropdown.Menu
          aria-label="Theme"
          selectedKeys={[theme]}
          selectionMode="single"
          onSelectionChange={(keys) => {
            const [next] = keys === "all" ? [] : [...keys];

            if (next) setTheme(next as Theme);
          }}
        >
          {options.map(({ id, label, icon: Icon }) => (
            <Dropdown.Item
              key={id}
              className="max-md:min-h-12"
              id={id}
              textValue={label}
            >
              <Icon className="size-4 text-muted max-md:size-5" />
              <Label className="max-md:text-base">{label}</Label>
              <Dropdown.ItemIndicator />
            </Dropdown.Item>
          ))}
        </Dropdown.Menu>
      </Dropdown.Popover>
    </Dropdown>
  );
}
