import { AxeBuilder } from '@axe-core/playwright';
import { expect, type Page } from '@playwright/test';

const waitForAnimations = (page: Page) =>
  page.evaluate(async () => {
    const ending = document
      .getAnimations()
      .filter(({ effect }) => effect?.getComputedTiming().endTime !== Infinity);
    await Promise.allSettled(ending.map(({ finished }) => finished));
  });

export async function expectAccessible(page: Page) {
  await waitForAnimations(page);
  const report = await new AxeBuilder({ page }).analyze();
  expect(report.violations).toEqual([]);
}
