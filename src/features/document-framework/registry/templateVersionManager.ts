import type { DocumentTemplate } from '../types';

export class TemplateVersionManager {
  public selectLatestActive(templates: readonly DocumentTemplate[]): DocumentTemplate | undefined {
    return templates
      .filter((template) => template.metadata.status === 'active')
      .sort((left, right) => right.metadata.updatedAt.localeCompare(left.metadata.updatedAt))[0];
  }

  public selectHistorical(
    templates: readonly DocumentTemplate[],
    version: string
  ): DocumentTemplate | undefined {
    return templates.find(
      (template) => template.metadata.version === version && template.metadata.status !== 'archived'
    );
  }
}

export const templateVersionManager = new TemplateVersionManager();
