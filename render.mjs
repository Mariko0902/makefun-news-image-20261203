import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Resvg } from '@resvg/resvg-js';

const directory = path.dirname(fileURLToPath(import.meta.url));
const svgPath = path.join(directory, 'frontpage.svg');
const pngPath = path.join(directory, 'entry.png');
const mainPath = path.join(directory, 'main.ts');
const svg = await readFile(svgPath, 'utf8');
const renderer = new Resvg(svg, {
  fitTo: { mode: 'width', value: 1024 },
  font: {
    fontFiles: [
      path.join(directory, 'fonts', 'Inter-Regular.ttf'),
      path.join(directory, 'fonts', 'Inter-Bold.ttf')
    ],
    loadSystemFonts: false,
    defaultFontFamily: 'Inter'
  }
});
const png = renderer.render().asPng();
const main = await readFile(mainPath, 'utf8');
const embeddedPngPattern = /^const embeddedPngBase64 = '[^']*';$/m;
if (!embeddedPngPattern.test(main)) {
  throw new Error('Could not locate embeddedPngBase64 constant in main.ts');
}
const updatedMain = main.replace(
  embeddedPngPattern,
  `const embeddedPngBase64 = '${png.toString('base64')}';`
);
await writeFile(pngPath, png);
await writeFile(mainPath, updatedMain);
console.log(`Rendered ${pngPath} (${png.length} bytes)`);
