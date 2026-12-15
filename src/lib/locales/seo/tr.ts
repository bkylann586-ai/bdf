// NEEDS_NATIVE_REVIEW
import { buildLocalizedSeoTable } from './types';

export const trSeo = buildLocalizedSeoTable('tr', {
  '/jpg-to-pdf': {
    title: "JPG'yi PDF'ye Çevir – Ücretsiz, Dosya Yüklemeden",
    description:
      'JPG fotoğraflarını tarayıcınızda PDF yapın. Dosyalarınız cihazınızdan çıkmaz. Ücretsiz, kayıt yok.',
  },
  '/png-to-pdf': {
    title: "PNG'yi PDF'ye Çevir – Özel ve Ücretsiz",
    description:
      "PNG görsellerini tarayıcıda tek PDF'de birleştirin. Yükleme ve kayıt gerekmez.",
  },
  '/image-to-pdf': {
    title: "Görsel PDF'ye – JPG, PNG, WebP Ücretsiz",
    description:
      "Görselleri PDF'ye çevirin, sayfa sırasını tarayıcıda değiştirin. Özel ve ücretsiz.",
  },
  '/pdf-to-jpg': {
    title: "PDF'yi JPG'ye Çevir – Sayfaları Görsel Yap",
    description:
      'Her PDF sayfasını tarayıcıda JPG olarak dışa aktarın. Dosyalar cihazınızda kalır.',
  },
  '/pdf-to-png': {
    title: "PDF'yi PNG'ye Çevir – Net Sayfa Görselleri",
    description:
      'PDF sayfalarını tarayıcıda PNG olarak kaydedin. Yükleme ve kayıt yok.',
  },
  '/split-pdf': {
    title: 'PDF Böl – Sayfa veya Aralığa Göre Ücretsiz',
    description:
      "PDF'yi aralıklara veya her N sayfada tarayıcıda bölün. Dosya yüklemeden.",
  },
  '/merge-pdf': {
    title: 'PDF Birleştir – Dosya Yüklemeden Çevrimiçi',
    description:
      "Birden çok PDF'yi tarayıcıda tek dosyada birleştirin. Sıralayın ve indirin. Yükleme yok.",
  },
});
