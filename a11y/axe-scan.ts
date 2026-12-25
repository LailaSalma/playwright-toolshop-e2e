import { test, type Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

export async function findViolations(page: Page, scope = 'html'): Promise<string[]> {
  const results = await new AxeBuilder({ page })
    .include(scope)
    .withTags(WCAG_TAGS)
    .analyze();

  await test.info().attach('axe-violations.json', {
    body: JSON.stringify(results.violations, null, 2),
    contentType: 'application/json',
  });

  return results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`);
}