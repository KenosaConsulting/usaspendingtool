// This uses the pdf.js library loaded from the CDN in index.html
declare const pdfjsLib: any;

const MAX_PAGES_TO_PROCESS = 5; // Process first 5 pages to balance detail and performance
const RENDER_SCALE = 2.0; // Use a higher scale for better OCR quality in Gemini

interface PdfProcessingResult {
  text: string;
  images: string[]; // Base64 encoded image data, without the data URL prefix
}

/**
 * Parses a PDF file, extracts all text content, and renders each page as a JPEG image.
 * @param file The PDF file object to parse.
 * @returns A promise that resolves to an object containing the text and an array of base64 image strings.
 */
export const processPdf = async (file: File): Promise<PdfProcessingResult> => {
  const fileReader = new FileReader();

  return new Promise((resolve, reject) => {
    fileReader.onload = async (event) => {
      if (!event.target?.result) {
        return reject(new Error("Failed to read file."));
      }

      try {
        const typedarray = new Uint8Array(event.target.result as ArrayBuffer);
        const pdf = await pdfjsLib.getDocument(typedarray).promise;
        const numPages = Math.min(pdf.numPages, MAX_PAGES_TO_PROCESS);

        let fullText = '';
        const images: string[] = [];
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d', { willReadFrequently: true });

        if (!context) {
          return reject(new Error("Could not create a 2D canvas context."));
        }

        for (let i = 1; i <= numPages; i++) {
          const page = await pdf.getPage(i);

          // 1. Extract raw text content (can be useful for Gemini)
          const textContent = await page.getTextContent();
          const pageText = textContent.items.map((item: any) => item.str).join(' ');
          fullText += pageText + '\n\n';

          // 2. Render page to a canvas as an image
          const viewport = page.getViewport({ scale: RENDER_SCALE });
          canvas.height = viewport.height;
          canvas.width = viewport.width;

          const renderContext = {
            canvasContext: context,
            viewport: viewport,
          };

          await page.render(renderContext).promise;

          // Get base64 representation and strip the data URL prefix
          const imageData = canvas.toDataURL('image/jpeg', 0.9).split(',')[1];
          images.push(imageData);
        }

        canvas.remove(); // Clean up the canvas element
        resolve({ text: fullText, images });

      } catch (error) {
        console.error('Error processing PDF:', error);
        reject(new Error('Could not process the PDF file. It might be corrupted or protected.'));
      }
    };

    fileReader.onerror = () => {
      reject(new Error("Error reading file."));
    };

    fileReader.readAsArrayBuffer(file);
  });
};
