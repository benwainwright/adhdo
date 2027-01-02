import { Dropdown, type DropdownProps } from 'antd';
import type { ReactNode } from 'react';
import { useActionDropdown } from './useActionDropdown.ts';

type ActionDropdownProperties = Readonly<
  Required<Pick<DropdownProps, 'children' | 'menu' | 'placement' | 'trigger'>>
>;

const findContainer = (trigger: HTMLElement) => trigger.closest('main') ?? document.body;

export function ActionDropdown(properties: ActionDropdownProperties) {
  const { isOpen, setIsOpen, panel, onKeyDown } = useActionDropdown();
  const { menu, trigger, placement, children } = properties;
  const showItems = (items: ReactNode) => (
    <div ref={panel} role="presentation" onKeyDown={onKeyDown}>
      {items}
    </div>
  );
  return (
    <Dropdown
      menu={menu}
      trigger={trigger}
      placement={placement}
      open={isOpen}
      onOpenChange={setIsOpen}
      getPopupContainer={findContainer}
      popupRender={showItems}
    >
      {children}
    </Dropdown>
  );
}
