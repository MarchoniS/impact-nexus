export type Organization = { id: string; name: string; slug: string };

export type WorkspaceProps = {
    workspace: { active: Organization | null; options: Organization[] };
    canCheckEngineHealth: boolean;
};
