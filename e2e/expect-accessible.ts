import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

export async function expectAccessible(page: Page) {
  const report = await new AxeBuilder({ page }).analyze();
  expect(report.violations).toEqual([]);
}
