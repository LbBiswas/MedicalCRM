import html2canvas from 'html2canvas';
import { PDFDocument } from 'pdf-lib';
import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactElement } from 'react';
import { isValidElement } from 'react';
import { buildEnterpriseDocumentStyles } from '../document-framework/styles/documentStyleSystem';
import {
  PdfEngineError,
  type PdfDocumentSource,
  type PdfProviderAdapter,
  type PdfProviderConfiguration,
} from './types';

const MIME_TYPE = 'application/pdf';
const RENDER_SCALE = 2;

export class PdfLibProvider implements PdfProviderAdapter {
  public readonly name = 'pdf-lib-provider';

  public async generate(
    source: PdfDocumentSource,
    configuration: PdfProviderConfiguration
  ): Promise<Blob> {
    try {
      const pdf = await PDFDocument.create();
      applyMetadata(pdf, source, configuration);

      const surface = createRenderingSurface(source);
      document.body.appendChild(surface.container);

      try {
        const canvas = await html2canvas(surface.paper, {
          backgroundColor: '#ffffff',
          logging: false,
          scale: RENDER_SCALE,
          useCORS: true,
          windowWidth: surface.paper.scrollWidth,
        });
        await addCanvasPages(pdf, canvas, configuration);
      } finally {
        surface.container.remove();
      }

      const bytes = await pdf.save();
      return new Blob([bytes], { type: MIME_TYPE });
    } catch (error) {
      if (error instanceof PdfEngineError) throw error;
      throw new PdfEngineError('PDF_GENERATION_FAILED', 'Unable to generate document.', {
        cause: error instanceof Error ? error.message : String(error),
      });
    }
  }
}

function createRenderingSurface(source: PdfDocumentSource): {
  readonly container: HTMLElement;
  readonly paper: HTMLElement;
} {
  if (typeof document === 'undefined') {
    throw new PdfEngineError(
      'PDF_PROVIDER_UNAVAILABLE',
      'HTML rendered PDF generation requires a browser document.'
    );
  }

  const container = document.createElement('div');
  container.setAttribute('aria-hidden', 'true');
  container.style.position = 'fixed';
  container.style.left = '-10000px';
  container.style.top = '0';
  container.style.width = '210mm';
  container.style.background = '#ffffff';
  container.style.pointerEvents = 'none';
  container.style.zIndex = '-1';

  const style = document.createElement('style');
  style.textContent = buildEnterpriseDocumentStyles();
  container.appendChild(style);

  const paper = document.createElement('div');
  paper.className = 'document-pdf-capture-surface';
  paper.innerHTML = renderSourceBody(source.body);
  container.appendChild(paper);

  return { container, paper };
}

function renderSourceBody(body: unknown): string {
  if (isValidElement(body)) {
    return renderToStaticMarkup(body as ReactElement);
  }

  if (typeof body === 'string') {
    return body;
  }

  return `<pre>${escapeHtml(JSON.stringify(body, null, 2) || '')}</pre>`;
}

async function addCanvasPages(
  pdf: PDFDocument,
  canvas: HTMLCanvasElement,
  configuration: PdfProviderConfiguration
): Promise<void> {
  const pageWidth = configuration.layout.page.width;
  const pageHeight = configuration.layout.page.height;
  const sliceHeight = Math.max(1, Math.floor(canvas.width * (pageHeight / pageWidth)));
  const pageCount = Math.max(1, Math.ceil(canvas.height / sliceHeight));

  for (let index = 0; index < pageCount; index += 1) {
    const sourceY = index * sliceHeight;
    const height = Math.min(sliceHeight, canvas.height - sourceY);
    const pageCanvas = pageCount === 1 ? canvas : sliceCanvas(canvas, sourceY, height);
    const image = await pdf.embedPng(pageCanvas.toDataURL('image/png'));
    const page = pdf.addPage([pageWidth, pageHeight]);
    page.drawImage(image, {
      x: 0,
      y: 0,
      width: pageWidth,
      height: pageHeight,
    });
  }
}

function sliceCanvas(
  canvas: HTMLCanvasElement,
  sourceY: number,
  height: number
): HTMLCanvasElement {
  const slice = document.createElement('canvas');
  slice.width = canvas.width;
  slice.height = height;
  const context = slice.getContext('2d');
  if (!context) {
    throw new PdfEngineError('PDF_GENERATION_FAILED', 'Unable to prepare PDF page image.');
  }
  context.drawImage(canvas, 0, sourceY, canvas.width, height, 0, 0, canvas.width, height);
  return slice;
}

function applyMetadata(
  pdf: PDFDocument,
  source: PdfDocumentSource,
  configuration: PdfProviderConfiguration
): void {
  if (!configuration.capabilities.includes('metadata')) return;
  const metadata = configuration.metadata;
  const generatedAt = metadata?.generatedAt ? new Date(metadata.generatedAt) : new Date();
  pdf.setTitle(source.title);
  pdf.setSubject(metadata?.documentType ?? source.documentType);
  pdf.setCreator(metadata?.hospitalName ?? 'Hospital Management System');
  pdf.setProducer('Enterprise Document Platform / pdf-lib');
  pdf.setCreationDate(generatedAt);
  pdf.setModificationDate(generatedAt);
  pdf.setKeywords(
    [source.templateId, source.templateVersion, metadata?.hospitalBusinessId].filter(
      Boolean
    ) as string[]
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export const pdfLibProvider = new PdfLibProvider();
