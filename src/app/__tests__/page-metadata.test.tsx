import { render, waitFor } from '@testing-library/react'
import { usePathname } from 'next/navigation'
import * as guide from '../guide/page'
import * as occasion from '../occasion/page'
import sitemap from '../sitemap'
import DynamicLayout from '../../components/DynamicLayout'
import I18nProvider from '../../components/I18nProvider'
import { getMetadata } from '../../utils/metadata'

jest.mock('next/navigation', () => ({
  usePathname: jest.fn(),
}))

const pages = [
  { path: '/guide/', page: guide },
  { path: '/occasion/', page: occasion },
]

describe.each(pages)('SEO metadata for $path', ({ path, page }) => {
  const url = `https://miracle-flower.vercel.app${path}`
  const metadata = (page as { metadata?: ReturnType<typeof getMetadata> }).metadata

  it('declares its own canonical, Open Graph URL and texts', () => {
    const home = getMetadata('ko')

    expect(metadata?.alternates?.canonical).toBe(url)
    expect(metadata?.openGraph?.url).toBe(url)
    expect(metadata?.title).not.toBe(home.title)
    expect(metadata?.description).not.toBe(home.description)
    expect(metadata?.openGraph?.title).toBe(metadata?.title)
    expect(metadata?.twitter?.title).toBe(metadata?.title)
  })

  it('is listed in the sitemap with the canonical URL', () => {
    expect(sitemap().map((entry) => entry.url)).toContain(url)
  })

  it.each(['ko', 'en'] as const)('keeps its own title after hydration (%s)', async (locale) => {
    localStorage.setItem('locale', locale)
    jest.mocked(usePathname).mockReturnValue(path)
    document.title = ''

    render(
      <I18nProvider>
        <DynamicLayout>content</DynamicLayout>
      </I18nProvider>,
    )

    const segment = path.replaceAll('/', '') as 'guide' | 'occasion'
    const expected = getMetadata(locale, segment)

    await waitFor(() => expect(document.title).toBe(expected.title))
    expect(expected.title).not.toBe(getMetadata(locale).title)
    expect(document.querySelector('meta[name="description"]')?.getAttribute('content')).toBe(expected.description)
  })
})
