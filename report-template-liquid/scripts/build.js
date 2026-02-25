import { execSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import fs from 'fs-extra';
import { Liquid } from 'liquidjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const projectRoot = path.resolve(__dirname, '..');
const templatesDir = path.join(projectRoot, 'templates');
const distDir = path.join(projectRoot, 'dist');
const dataFile = path.join(projectRoot, 'data', 'test-results.json');

const engine = new Liquid({
  root: templatesDir,
  extname: '.liquid',
});

// Add custom filters
engine.registerFilter('json', (value) => JSON.stringify(value));
engine.registerFilter('slug', (value) => value.toLowerCase().replace(/[^a-z0-9]+/g, '-'));

async function build() {
  console.log('Building report...');

  // Ensure dist directory exists
  await fs.ensureDir(distDir);
  await fs.ensureDir(path.join(distDir, 'features'));

  // Read data
  const testData = await fs.readJson(dataFile);

  // Render index.liquid
  console.log('Rendering dashboard...');
  const indexHtml = await engine.renderFile('index', { data: testData });
  await fs.writeFile(path.join(distDir, 'index.html'), indexHtml);

  // Render each feature
  console.log('Rendering features...');
  for (const feature of testData.features) {
    const featureSlug = feature.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    const featureHtml = await engine.renderFile('feature', {
      data: testData,
      feature: feature,
      base_url: '..',
    });
    await fs.writeFile(path.join(distDir, 'features', `${featureSlug}.html`), featureHtml);
  }

  // Compile CSS
  console.log('Compiling CSS...');
  const cssIn = path.join(projectRoot, 'src', 'styles', 'main.css');
  const cssOut = path.join(distDir, 'styles.css');
  await fs.ensureDir(path.dirname(cssOut));

  // Create a basic main.css if it doesn't exist
  if (!(await fs.pathExists(cssIn))) {
    await fs.writeFile(
      cssIn,
      "@import 'tailwindcss';\n\n@theme inline {\n  --color-background: white;\n  --color-foreground: black;\n}",
    );
  }

  try {
    execSync(`npx @tailwindcss/cli -i ${cssIn} -o ${cssOut}`, { stdio: 'inherit' });
  } catch (error) {
    console.error('Error compiling CSS:', error);
  }

  // Copy JS
  console.log('Copying JS...');
  const jsInDir = path.join(projectRoot, 'src', 'scripts');
  const jsOutDir = path.join(distDir, 'scripts');
  if (await fs.pathExists(jsInDir)) {
    await fs.ensureDir(jsOutDir);
    await fs.copy(jsInDir, jsOutDir);
  }

  console.log('Build complete!');
}

build().catch((err) => {
  console.error('Build failed:', err);
  process.exit(1);
});
