import type { DocumentTemplate, DocumentTemplateStatus } from '../types';
import { validateTemplate } from './templateValidation';

export class DocumentTemplateRegistry {
  private readonly templates = new Map<string, DocumentTemplate>();

  public register(template: DocumentTemplate): void {
    const result = validateTemplate(template, [...this.templates.keys()]);
    if (!result.valid) {
      throw new Error(`Document template registration failed: ${result.errors.join(' ')}`);
    }

    this.templates.set(template.metadata.templateId, template);
  }

  public resolve(templateId: string): DocumentTemplate {
    const template = this.templates.get(templateId);
    if (!template) {
      throw new Error(`Document template '${templateId}' is not registered.`);
    }

    return template;
  }

  public resolveRenderable(templateId: string): DocumentTemplate {
    const template = this.resolve(templateId);
    if (template.metadata.status !== 'active') {
      throw new Error(`Document template '${templateId}' is not active and cannot be rendered.`);
    }

    return template;
  }

  public list(status?: DocumentTemplateStatus): readonly DocumentTemplate[] {
    const templates = [...this.templates.values()];
    return status ? templates.filter((template) => template.metadata.status === status) : templates;
  }

  public clear(): void {
    this.templates.clear();
  }
}

export const documentTemplateRegistry = new DocumentTemplateRegistry();
