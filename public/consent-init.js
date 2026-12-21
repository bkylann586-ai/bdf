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
        // Only replay a decision issued by the active external TCF CMP.
        // A legacy/local banner preference is not proof of regulatory consent.
        if (
          parsedConsent &&
          parsedConsent.source === 'tcf_cmp' &&
          parsedConsent.updatedAt &&
          (parsedConsent.ad_storage === 'granted' || parsedConsent.ad_storage === 'denied') &&
          (parsedConsent.ad_user_data === 'granted' || parsedConsent.ad_user_data === 'denied') &&
          (parsedConsent.ad_personalization === 'granted' || parsedConsent.ad_personalization === 'denied') &&
          (parsedConsent.analytics_storage === 'granted' || parsedConsent.analytics_storage === 'denied')
        ) {
          window.gtag('consent', 'update', {
            ad_storage: parsedConsent.ad_storage,
            ad_user_data: parsedConsent.ad_user_data,
            ad_personalization: parsedConsent.ad_personalization,
            analytics_storage: parsedConsent.analytics_storage,
          });
        }
      }
    } catch (e) {
      // Keep the default-denied state if stored consent cannot be validated.
    }
  }
})();