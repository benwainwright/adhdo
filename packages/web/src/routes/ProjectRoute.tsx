import type { ProjectDetails } from '@starter/core';
import { useLocation, useParams } from 'react-router';
import { useProjects } from '#src/data/projects/useProjects.ts';
import type { DetailsActions } from '#src/data/useDetailsActions.ts';
import { useLeavePage } from '#src/hooks/useLeavePage.ts';
import { parseProjectDraft } from '#src/lib/drafts.ts';
import { ProjectPage } from '#src/pages/ProjectPage.tsx';
import { findStart, saveIfFound } from './find-start.ts';

interface ProjectRouteProperties {
  readonly actions: DetailsActions;
}

export function NewProjectRoute({ actions }: ProjectRouteProperties) {
  const { inboxId, ...start } = parseProjectDraft(useLocation().state);
  const { leave, leaveOnceSaved } = useLeavePage(inboxId === undefined ? '/projects' : '/inbox');
  const save = (details: ProjectDetails) =>
    inboxId === undefined
      ? actions.projects.add(details)
      : actions.sort(
          { id: inboxId },
          { kind: 'project', project: { ...details, id: crypto.randomUUID() } },
        );
  return (
    <ProjectPage
      heading="New project"
      saveLabel="Save project"
      state={{ kind: 'ready', data: start }}
      save={(details) => leaveOnceSaved(save(details))}
      close={leave}
      retry={leave}
    />
  );
}

export function EditProjectRoute({ actions }: ProjectRouteProperties) {
  const { id } = useParams();
  const { title } = parseProjectDraft(useLocation().state);
  const { state, retry } = useProjects();
  const { leave, leaveOnceSaved } = useLeavePage('/projects');
  const { found, start } = findStart(state, { id, typedTitle: title });
  const save = (details: ProjectDetails) =>
    leaveOnceSaved(saveIfFound(found, (project) => actions.projects.save(project, details)));
  const page = { heading: 'Edit project', saveLabel: 'Save', state: start, save, retry };
  return <ProjectPage key={id} {...page} close={leave} />;
}
