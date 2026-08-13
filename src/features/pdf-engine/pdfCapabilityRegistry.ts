import type { PdfCapability, PdfCapabilityDeclaration } from './types';

export class PdfCapabilityRegistry {
  private readonly declarations = new Map<string, PdfCapabilityDeclaration>();

  public register(declaration: PdfCapabilityDeclaration): void {
    if (!declaration.templateId.trim()) {
      throw new Error('PDF capability declaration requires a templateId.');
    }

    const uniqueCapabilities = Array.from(new Set(declaration.capabilities));
    this.declarations.set(declaration.templateId, {
      ...declaration,
      capabilities: uniqueCapabilities,
    });
  }

  public getCapabilities(templateId: string): readonly PdfCapability[] {
    return this.declarations.get(templateId)?.capabilities ?? [];
  }

  public supports(templateId: string, capability: PdfCapability): boolean {
    return this.getCapabilities(templateId).includes(capability);
  }

  public list(): readonly PdfCapabilityDeclaration[] {
    return Array.from(this.declarations.values());
  }

  public clear(): void {
    this.declarations.clear();
  }
}

export const pdfCapabilityRegistry = new PdfCapabilityRegistry();
