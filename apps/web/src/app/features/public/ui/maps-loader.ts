/**
 * Google Maps JavaScript API yükleyicisi — yalnızca tarayıcıda, yalnızca bir kez (spec §9).
 * Anahtar HTTP referrer ile kısıtlı tarayıcı anahtarıdır (gizli değildir); env'den gelir.
 */
let loading: Promise<void> | null = null;

export function loadGoogleMaps(apiKey: string): Promise<void> {
  loading ??= new Promise<void>((resolve, reject) => {
    const w = window as Window & { __skMapsReady?: () => void };
    w.__skMapsReady = () => resolve();
    const params = new URLSearchParams({
      key: apiKey,
      v: 'weekly',
      loading: 'async',
      libraries: 'marker',
      language: 'tr',
      region: 'TR',
      callback: '__skMapsReady',
    });
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?${params}`;
    script.async = true;
    script.onerror = () => {
      loading = null;
      reject(new Error('Google Maps yüklenemedi'));
    };
    document.head.appendChild(script);
  });
  return loading;
}
