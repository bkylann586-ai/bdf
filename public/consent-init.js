(function () {
  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  if (typeof window.gtag !== 'function') {
    window.gtag = gtag;
  }
  if (!window.__pdfquickConsentDefaultSet) {
    window.__pdfquickConsentDefaultSet = true;
    window.gtag('consent', 'default', {
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
      analytics_storage: 'denied',
      wait_for_update: 500,
    });
    try {
      var rawConsent = localStorage.getItem('pdfquick_consent_v1');
      if (rawConsent) {
        var parsedConsent = JSON.parse(rawConsent);
        if (
          parsedConsent &&
          parsedConsent.updatedAt &&
          (parsedConsent.ad_storage === 'granted' || parsedConsent.ad_storage === 'denied') &&
          (parsedConsent.analytics_storage === 'granted' || parsedConsent.analytics_storage === 'denied')
        ) {
          window.gtag('consent', 'update', {
            ad_storage: parsedConsent.ad_storage,
            ad_user_data: parsedConsent.ad_user_data || 'denied',
            ad_personalization: parsedConsent.ad_personalization || 'denied',
            analytics_storage: parsedConsent.analytics_storage,
          });
        }
      }
    } catch (e) {
      // ignore storage errors
    }
  }
})();
