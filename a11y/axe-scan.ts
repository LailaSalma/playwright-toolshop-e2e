import { type Page } from '@playwright/test';
import { AxeBuilder } from '@axe-core/playwright';
import { attachJson } from '../reporting/attach-json';

const WCAG_TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'];

export async function findViolations(page: Page, scope = 'html'): Promise<string[]> {
  const results = await new AxeBuilder({ page })
    .include(scope)
    .withTags(WCAG_TAGS)
    .analyze();

  await attachJson('axe-violations.json', results.violations);

  return results.violations.map((violation) => `${violation.id} (${violation.nodes.length})`);
}