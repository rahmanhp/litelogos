import {
  AtomStrokeIcon,
  DeviceMobileStrokeIcon,
  DownloadStrokeIcon,
  GlobeStrokeIcon,
  FileTextStrokeIcon,
  FolderStrokeIcon,
  GridFourStrokeIcon,
  LifebuoyStrokeIcon,
  PlanetStrokeIcon,
  RobotStrokeIcon,
  RocketStrokeIcon,
  StoreStrokeIcon,
  WindowStrokeIcon,
} from "@liteds/icons-react";
import type { ComponentType, SVGProps } from "react";
import type { PlatformId } from "@/lib/platforms";

type Icon = ComponentType<SVGProps<SVGSVGElement>>;

/** The icons of the sidebar's sections, by slug. The pages inside a section have none. */
const NAV_ICONS: Record<string, Icon> = {
  logos: GridFourStrokeIcon,
  start: RocketStrokeIcon,
  setup: DownloadStrokeIcon,
  brands: StoreStrokeIcon,
  resources: FolderStrokeIcon,
  support: LifebuoyStrokeIcon,
  legal: FileTextStrokeIcon,
  ecosystem: PlanetStrokeIcon,
};

const PLATFORM_ICONS: Record<PlatformId, Icon> = {
  web: GlobeStrokeIcon,
  apple: DeviceMobileStrokeIcon,
  android: RobotStrokeIcon,
  windows: WindowStrokeIcon,
  "react-native": AtomStrokeIcon,
};

export function NavIcon({ slug, className }: { slug: string; className?: string }) {
  const Icon = NAV_ICONS[slug];
  return Icon ? <Icon aria-hidden="true" className={className} /> : null;
}

export function PlatformIcon({ platform, className }: { platform: PlatformId; className?: string }) {
  const Icon = PLATFORM_ICONS[platform];
  return <Icon aria-hidden="true" className={className} />;
}
