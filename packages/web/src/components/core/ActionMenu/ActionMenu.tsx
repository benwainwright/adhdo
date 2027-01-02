import { Ellipsis } from 'lucide-react';
import type { MouseEvent, ReactNode } from 'react';
import type { Action } from '#src/components/core/ButtonRow/ButtonRow.tsx';
import { ActionDropdown } from './ActionDropdown.tsx';
import styles from './ActionMenu.module.css';

const BROWSER_MENU_TARGETS = 'a, input, textarea, select';

interface ActionMenuProperties {
  readonly subject: string;
  readonly actions: readonly Action[];
  readonly children: (more?: ReactNode) => ReactNode;
}

const buildMenu = (subject: string, actions: readonly Action[]) => ({
  'aria-label': `Actions for ${subject}`,
  items: actions.map(({ label, icon: Icon, isDanger = false, onPress }) => ({
    key: label,
    label,
    danger: isDanger,
    icon: Icon && <Icon />,
    onClick: onPress,
  })),
});

function keepBrowserMenu(event: MouseEvent) {
  if (event.target instanceof Element && event.target.closest(BROWSER_MENU_TARGETS) !== null) {
    event.stopPropagation();
  }
}

function keepToInnermost(event: MouseEvent) {
  event.stopPropagation();
}

export function ActionMenu({ subject, actions, children }: ActionMenuProperties) {
  if (actions.length === 0) {
    return <>{children()}</>;
  }
  const menu = buildMenu(subject, actions);
  const more = (
    <ActionDropdown menu={menu} trigger={['click']} placement="bottomRight">
      <button
        type="button"
        aria-haspopup="menu"
        aria-label={`More: ${subject}`}
        className={styles['more']}
      >
        <Ellipsis />
      </button>
    </ActionDropdown>
  );
  return (
    <div className={styles['area']} onContextMenu={keepToInnermost}>
      <ActionDropdown menu={menu} trigger={['contextMenu']} placement="bottomLeft">
        <div className={styles['area']} onContextMenuCapture={keepBrowserMenu}>
          {children(more)}
        </div>
      </ActionDropdown>
    </div>
  );
}
