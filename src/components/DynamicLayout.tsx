'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { useI18n } from './I18nProvider';
import { getJsonLd, getMetadata, getPageFromPath } from '../utils/metadata';

interface DynamicLayoutProps {
  children: React.ReactNode;
}

export default function DynamicLayout({ children }: DynamicLayoutProps) {
  const { locale } = useI18n();
  const pathname = usePathname();

  useEffect(() => {
    const updateDOM = () => {
      try {
        // Update page title
        const isKorean = locale === 'ko';
        const metadata = getMetadata(locale, getPageFromPath(pathname));
        const title = String(metadata.title);
        document.title = title;

        // Update meta description
        const description = String(metadata.description);
        
        let metaDescription = document.querySelector('meta[name="description"]') as HTMLMetaElement | null;
        if (!metaDescription) {
          // Create meta description if missing (tests / some pages may not have it)
          metaDescription = document.createElement('meta');
          metaDescription.setAttribute('name', 'description');
          document.head.appendChild(metaDescription);
        }
        if (metaDescription) {
          metaDescription.setAttribute('content', description);
        }

        // Update OG tags
        const ensureMetaProperty = (property: string, content: string) => {
          let el = document.querySelector(`meta[property="${property}"]`) as HTMLMetaElement | null;
          if (!el) {
            el = document.createElement('meta');
            el.setAttribute('property', property);
            document.head.appendChild(el);
          }
          el.setAttribute('content', content);
        };

        ensureMetaProperty('og:title', title);
        ensureMetaProperty('og:description', description);
        ensureMetaProperty('og:locale', isKorean ? 'ko_KR' : 'en_US');

        // Update locale-managed JSON-LD only
        const existingJsonLdScripts = document.querySelectorAll('script[data-locale-jsonld="true"]');
        const jsonLdData = getJsonLd(locale);
        
        existingJsonLdScripts.forEach(script => script.remove());
        
        jsonLdData.forEach((jsonLd) => {
          if (jsonLd && '@context' in jsonLd) {
            const script = document.createElement('script');
            script.type = 'application/ld+json';
            script.setAttribute('data-locale-jsonld', 'true');
            script.textContent = JSON.stringify(jsonLd);
            document.head.appendChild(script);
          }
        });

        // Skip hreflang updates to avoid DOM conflicts during routing
        // These will be handled by Next.js Head component if needed
      } catch (error) {
        // 에러 레벨에 따른 적절한 처리
        console.error('DynamicLayout DOM update failed:', {
          error: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined,
          locale,
          timestamp: new Date().toISOString()
        });

        // 프로덕션 환경에서는 에러 모니터링 서비스로 전송
        if (process.env.NODE_ENV === 'production' && error instanceof Error) {
          // 예: Sentry.captureException(error, { tags: { component: 'DynamicLayout' } });
        }

        // 크리티컬하지 않은 에러이므로 앱을 중단시키지 않음
        // 대신 기본값으로 폴백
        try {
          document.documentElement.lang = locale;
          document.title = locale === 'ko' 
            ? "Miracle Flower - 미라클 플라워"
            : "Miracle Flower";
        } catch (fallbackError) {
          console.error('DynamicLayout fallback failed:', fallbackError);
        }
      }
    };

    const rafId = requestAnimationFrame(updateDOM);

    return () => {
      cancelAnimationFrame(rafId);
    };
  }, [locale, pathname]);

  return <>{children}</>;
}
