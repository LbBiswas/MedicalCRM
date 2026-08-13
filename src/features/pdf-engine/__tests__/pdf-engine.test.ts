import { describe, expect, it, vi } from 'vitest';

import {
  EnterprisePdfEngine,
  PdfCapabilityRegistry,
  PdfEngineError,
  PdfLayoutEngine,
  PdfLibProvider,
  type PdfProviderAdapter,
} from '..';

const onePixelPng =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/p9sAAAAASUVORK5CYII=';

vi.mock('html2canvas', () => ({
  default: vi.fn(async () => ({
    width: 800,
    height: 1000,
    toDataURL: () => onePixelPng,
  })),
}));

const source = {
  templateId: 'invoice-template',
  templateVersion: '1.0.0',
  documentType: 'Invoice',
  title: 'Invoice INV-2026-000001',
  body: { amount: 100 },
};

describe('EnterprisePdfEngine', () => {
  it('uses the production pdf-lib provider by default', async () => {
    const registry = new PdfCapabilityRegistry();
    registry.register({
      templateId: source.templateId,
      capabilities: ['metadata', 'pageNumbers', 'watermark'],
      updatedAt: '2026-07-29T00:00:00.000Z',
    });
    const engine = new EnterprisePdfEngine({ capabilityRegistry: registry });

    const result = await engine.generate({
      source,
      metadata: { hospitalName: 'City Hospital', generatedAt: '2026-07-29T10:00:00.000Z' },
      watermark: 'ORIGINAL',
    });

    expect(result.providerName).toBe('pdf-lib-provider');
    expect(result.blob.type).toBe('application/pdf');
    expect(result.blob.size).toBeGreaterThan(0);
  });

  it('allows direct pdf-lib provider usage through the adapter contract', async () => {
    const provider = new PdfLibProvider();
    const engine = new EnterprisePdfEngine({
      provider,
      capabilityRegistry: new PdfCapabilityRegistry(),
    });

    expect(engine).toBeInstanceOf(EnterprisePdfEngine);
    expect(provider.name).toBe('pdf-lib-provider');
  });

  it('configures provider features from the PDF capability registry', async () => {
    const registry = new PdfCapabilityRegistry();
    registry.register({
      templateId: source.templateId,
      capabilities: ['metadata', 'pageNumbers', 'watermark'],
      updatedAt: '2026-07-29T00:00:00.000Z',
    });
    const provider: PdfProviderAdapter = {
      name: 'test-provider',
      generate: vi.fn(async () => new Blob(['pdf'])),
    };
    const engine = new EnterprisePdfEngine({ provider, capabilityRegistry: registry });

    const result = await engine.generate({
      source,
      watermark: 'REPRINT',
      metadata: { hospitalName: 'City Hospital', generatedAt: '2026-07-29T10:00:00.000Z' },
    });

    expect(result.providerName).toBe('test-provider');
    expect(result.capabilities).toEqual(['metadata', 'pageNumbers', 'watermark']);
    expect(provider.generate).toHaveBeenCalledWith(
      source,
      expect.objectContaining({
        capabilities: ['metadata', 'pageNumbers', 'watermark'],
        metadata: expect.objectContaining({
          hospitalName: 'City Hospital',
          documentType: 'Invoice',
          templateVersion: '1.0.0',
        }),
        pagination: expect.objectContaining({ pageNumbers: true, repeatTableHeaders: true }),
        watermark: expect.objectContaining({ kind: 'REPRINT', text: 'Reprint' }),
      })
    );
  });

  it('omits optional features when the template does not declare the capability', async () => {
    const registry = new PdfCapabilityRegistry();
    registry.register({
      templateId: source.templateId,
      capabilities: ['pageNumbers'],
      updatedAt: '2026-07-29T00:00:00.000Z',
    });
    const provider: PdfProviderAdapter = {
      name: 'test-provider',
      generate: vi.fn(async () => new Blob(['pdf'])),
    };
    const engine = new EnterprisePdfEngine({ provider, capabilityRegistry: registry });

    await engine.generate({
      source,
      watermark: 'COPY',
      metadata: { hospitalName: 'City Hospital' },
    });

    expect(provider.generate).toHaveBeenCalledWith(
      source,
      expect.objectContaining({
        metadata: undefined,
        watermark: undefined,
        pagination: expect.objectContaining({ pageNumbers: true }),
      })
    );
  });

  it('returns a structured error for unsupported templates', async () => {
    const engine = new EnterprisePdfEngine({ capabilityRegistry: new PdfCapabilityRegistry() });

    await expect(engine.generate({ source })).rejects.toMatchObject({
      code: 'PDF_UNSUPPORTED_DOCUMENT',
      details: { templateId: source.templateId },
    });
  });

  it('wraps unexpected provider failures as structured generation errors', async () => {
    const registry = new PdfCapabilityRegistry();
    registry.register({
      templateId: source.templateId,
      capabilities: ['metadata'],
      updatedAt: '2026-07-29T00:00:00.000Z',
    });
    const provider: PdfProviderAdapter = {
      name: 'test-provider',
      generate: vi.fn(async () => {
        throw new Error('adapter exploded');
      }),
    };
    const engine = new EnterprisePdfEngine({ provider, capabilityRegistry: registry });

    await expect(engine.generate({ source })).rejects.toBeInstanceOf(PdfEngineError);
    await expect(engine.generate({ source })).rejects.toMatchObject({
      code: 'PDF_GENERATION_FAILED',
      details: { cause: 'adapter exploded' },
    });
  });
});

describe('PdfCapabilityRegistry', () => {
  it('deduplicates registered capabilities', () => {
    const registry = new PdfCapabilityRegistry();

    registry.register({
      templateId: 'receipt-template',
      capabilities: ['metadata', 'metadata', 'attachments'],
      updatedAt: '2026-07-29T00:00:00.000Z',
    });

    expect(registry.getCapabilities('receipt-template')).toEqual(['metadata', 'attachments']);
    expect(registry.supports('receipt-template', 'attachments')).toBe(true);
  });
});

describe('PdfLayoutEngine', () => {
  it('creates reusable portrait and landscape layout areas', () => {
    const engine = new PdfLayoutEngine();

    const portrait = engine.createLayout({ paperSize: 'A4', orientation: 'portrait' });
    const landscape = engine.createLayout({ paperSize: 'A4', orientation: 'landscape' });

    expect(portrait.page.width).toBeLessThan(portrait.page.height);
    expect(landscape.page.width).toBeGreaterThan(landscape.page.height);
    expect(portrait.contentArea.height).toBeGreaterThan(0);
    expect(portrait.headerArea.width).toBe(portrait.contentArea.width);
    expect(portrait.footerArea.width).toBe(portrait.contentArea.width);
  });
});
