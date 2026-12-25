import { test, expect } from '../fixtures/test-fixtures';
import { findViolations } from '../a11y/axe-scan';

const KNOWN_VIOLATIONS: string[] = [] ;

test.describe('Contact page accessibility', () => {
    test('has no unknown WCAG A or AA violations', async ({contactPage, page}) => {
        await contactPage.goto();
        await expect(contactPage.header).toBeVisible();

        const violations = await findViolations(page, '.auth-form');

        expect(violations).toEqual(KNOWN_VIOLATIONS);

    })
})