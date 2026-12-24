// pdf.js faqat kerak bo‘lganda yuklanadi. "legacy" yig‘ma eskiroq Android brauzerlarida ham ishlaydi.
let lib;
export async function loadPdf(blob) {
  if (!lib) {
    const [pdfjs, worker] = await Promise.all([
      import('pdfjs-dist/legacy/build/pdf.mjs'),
      import('pdfjs-dist/legacy/build/pdf.worker.min.mjs?url'),
    ]);
    pdfjs.GlobalWorkerOptions.workerSrc = worker.default;
    lib = pdfjs;
  }
  return lib.getDocument({ data: await blob.arrayBuffer() }).promise;
}

export async function extractPdfText(blob) {
  const pdf = await loadPdf(blob);
  const pages = [];
  for (let n = 1; n <= pdf.numPages; n++) {
    const content = await (await pdf.getPage(n)).getTextContent();
    pages.push(content.items.map((it) => (it.str ?? '') + (it.hasEOL ? '\n' : '')).join(''));
  }
  await pdf.loadingTask.destroy();
  return pages.join('\n');
}
