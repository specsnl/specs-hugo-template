import { test, expect } from '@playwright/test';

test.describe('Homepage', () => {
    test.beforeEach(async ({ page }) => {
        await page.goto('/');
    });

    test('shows the title, language and description', async ({ page }) => {
        await expect(page).toHaveTitle([[ .ProjectName | toRawJson ]]);
        await expect(page.locator('html')).toHaveAttribute('lang', '[[ .Locale ]]');
        await expect(page.locator('meta[name="description"]')).toHaveAttribute(
            'content',
            [[ .ProjectDescription | toRawJson ]],
        );
        await expect(page.getByRole('heading', { level: 1 })).toHaveText([[ .ProjectName | toRawJson ]]);
    });

    test('loads the stylesheet', async ({ page, request }) => {
        const href = await page.locator('link[rel="stylesheet"]').getAttribute('href');
        expect(href).not.toBeNull();

        const response = await request.get(href!);
        expect(response.ok()).toBe(true);
    });

    test('sets no cookies', async ({ page }) => {
        expect(await page.context().cookies()).toEqual([]);
    });

    test('fits a mobile screen without scrolling sideways', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });

        const overflows = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
        expect(overflows).toBe(false);
    });
});
