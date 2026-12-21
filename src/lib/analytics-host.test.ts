import { expect, test } from 'vitest'
import { isAnalyticsHost } from './analytics-host'

test('the live site reports analytics, with or without www', () => {
  expect(isAnalyticsHost('mariachielcuis.com')).toBe(true)
  expect(isAnalyticsHost('www.mariachielcuis.com')).toBe(true)
  expect(isAnalyticsHost('MariachiElCuis.com')).toBe(true)
})

test('local copies, test runs and previews never report analytics', () => {
  for (const host of [
    'localhost',
    '127.0.0.1',
    '[::1]',
    '',
    'mariachi-el-cuis-git-main-mariachicesar.vercel.app',
    'staging.mariachielcuis.com',
    'mariachielcuis.com.evil.example',
  ]) {
    expect(isAnalyticsHost(host), host).toBe(false)
  }
})
