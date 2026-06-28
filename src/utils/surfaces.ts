import type { AppSettings, SurfaceType } from '@/src/types/dog';

export const ALL_SURFACE_TYPES: SurfaceType[] = ['asphalt', 'concrete', 'grass'];

export function normalizeEnabledSurfaces(settings: Partial<AppSettings>): SurfaceType[] {
  const fromList = settings.enabledSurfaces?.filter((surface) =>
    ALL_SURFACE_TYPES.includes(surface),
  );
  if (fromList && fromList.length > 0) return fromList;

  if (settings.defaultSurface && ALL_SURFACE_TYPES.includes(settings.defaultSurface)) {
    return [settings.defaultSurface];
  }

  return ['asphalt'];
}

export function toggleEnabledSurface(
  enabledSurfaces: SurfaceType[],
  surface: SurfaceType,
): SurfaceType[] {
  if (enabledSurfaces.includes(surface)) {
    const next = enabledSurfaces.filter((item) => item !== surface);
    return next.length > 0 ? next : enabledSurfaces;
  }
  return [...enabledSurfaces, surface];
}

export function formatSurfaceList(surfaces: SurfaceType[]): string {
  if (surfaces.length === ALL_SURFACE_TYPES.length) return 'all surfaces';
  return surfaces.join(', ');
}
