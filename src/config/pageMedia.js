export const pageMedia = {
  homeHero: {
    src: '/cover_phot.jpeg',
    fallback: '/cover_photo.jpeg',
    alt: 'Wimalasooriya Farms aerial sunlit commercial poultry estate in Matale, Wilgamuwa, Sri Lanka',
  },
  aboutBanner: {
    src: '/farm-hero.jpeg',
    fallback: '/cover_photo.jpeg',
    alt: 'Wimalasooriya Farms modular commercial layer sheds and feed silos in the Matale hills, Sri Lanka',
  },
  wholesaleBanner: {
    src: '/images/wholesale-trays.jpg',
    fallback: '/farm-hero.jpeg',
    alt: 'Graded commercial brown farm eggs in 30-egg trays prepared for wholesale dispatch',
  },
  loyaltyBanner: {
    src: '/images/fresh-eggs-harvest.jpg',
    fallback: '/cover_phot.jpeg',
    secondaryFallback: '/cover_photo.jpeg',
    alt: 'Fresh morning harvest brown eggs graded daily for Wimalasooriya Farms VIP loyalty partners',
  },
  mobileAppBanner: {
    src: '/images/farm-operations-tablet.jpg',
    fallback: '/farm-hero.jpeg',
    alt: 'Mobile and tablet poultry supply ordering and live route telemetry for retail partners',
  },
  contactBanner: {
    src: '/images/fleet-dispatch-matale.jpg',
    fallback: '/cover_phot.jpeg',
    secondaryFallback: '/cover_photo.jpeg',
    alt: 'Wimalasooriya Farms GPS-tracked commercial delivery fleet corridor in Matale, Wilgamuwa',
  },
};

export function handleMediaError(media) {
  return (e) => {
    const img = e.currentTarget;
    const step = Number(img.dataset.fallbackStep || '0');
    if (step === 0 && media?.fallback && img.src !== media.fallback) {
      img.dataset.fallbackStep = '1';
      img.src = media.fallback;
    } else if (step <= 1 && media?.secondaryFallback && img.src !== media.secondaryFallback) {
      img.dataset.fallbackStep = '2';
      img.src = media.secondaryFallback;
    } else if (step <= 2 && !img.src.endsWith('/cover_photo.jpeg')) {
      img.dataset.fallbackStep = '3';
      img.src = '/cover_photo.jpeg';
    }
  };
}
