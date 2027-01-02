import { Link } from 'react-router';
import type { ProjectDraft, TaskDraft } from '#src/lib/drafts.ts';

interface AdvancedLinkProperties {
  readonly to: string;
  readonly draft: TaskDraft | ProjectDraft;
}

export function AdvancedLink({ to, draft }: AdvancedLinkProperties) {
  return (
    <div>
      <Link to={to} state={draft} className="page-link">
        Advanced
      </Link>
    </div>
  );
}
