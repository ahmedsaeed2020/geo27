import sitesTeams from '@/assets/geointime/sites-teams.webp';
import presenceSite from '@/assets/geointime/presence-site.webp';
import tasksExecution from '@/assets/geointime/tasks-execution.webp';
import bandSites from '@/assets/geointime/band-sites.webp';
import bandEvidence from '@/assets/geointime/band-evidence.webp';
import bandOvertime from '@/assets/geointime/band-overtime.webp';
import arrival from '@/assets/geointime/arrival.webp';
import warehouseTeam from '@/assets/geointime/warehouse-team.webp';
import decisionSupervisor from '@/assets/geointime/decision-supervisor.webp';
import siteWalk from '@/assets/geointime/site-walk.webp';
import hrManager from '@/assets/geointime/hr-manager.webp';
import logo from '@/assets/geointime/logo.png';
import logoOnDark from '@/assets/geointime/logo-on-dark.png';
import uiOperations from '@/assets/geointime/ui-operations.webp';
import uiMap from '@/assets/geointime/ui-map.webp';
import uiHr from '@/assets/geointime/ui-hr.webp';
import uiTime from '@/assets/geointime/ui-time.webp';
import uiLocation from '@/assets/geointime/ui-location.webp';
import uiOvertime from '@/assets/geointime/ui-overtime.webp';
import uiPayroll from '@/assets/geointime/ui-payroll.webp';
import uiTasks from '@/assets/geointime/ui-tasks.webp';
import uiEvidence from '@/assets/geointime/ui-evidence.webp';
import type { GeoGroup, GeoPhoto, GeoScreen } from '@/content/geointime';

/** Approved GeoInTime atlas characters (generated photographs) with their natural sizes. */
export const HERO_CIRCLES = [
  { src: sitesTeams, width: 1024, height: 1024 },
  { src: presenceSite, width: 1024, height: 1024 },
  { src: tasksExecution, width: 1024, height: 1024 },
] as const;

export const BAND_PHOTOS: Record<GeoPhoto, { src: string; width: number; height: number }> = {
  'band-sites': { src: bandSites, width: 1920, height: 800 },
  arrival: { src: arrival, width: 1920, height: 1088 },
  'band-evidence': { src: bandEvidence, width: 1920, height: 800 },
  'band-overtime': { src: bandOvertime, width: 1920, height: 800 },
};

/** Circle tabs of the product section; portrait photos are framed on the people, never stretched. */
export const GROUP_PHOTOS: Record<GeoGroup, { src: string; width: number; height: number; position: string }> = {
  operations: { src: siteWalk, width: 1152, height: 1536, position: '50% 30%' },
  hr: { src: hrManager, width: 1088, height: 1920, position: '62% 28%' },
  tasks: { src: tasksExecution, width: 1024, height: 1024, position: '50% 40%' },
};

/** Authentic GeoInTime interface captures from the owner's V5 content file. */
export const SCREENS: Record<GeoScreen, string> = {
  'ui-operations': uiOperations, 'ui-map': uiMap, 'ui-hr': uiHr, 'ui-time': uiTime, 'ui-location': uiLocation,
  'ui-overtime': uiOvertime, 'ui-payroll': uiPayroll, 'ui-tasks': uiTasks, 'ui-evidence': uiEvidence,
};

export const MEDIA = {
  warehouseTeam: { src: warehouseTeam, width: 1024, height: 1024 },
  decision: { src: decisionSupervisor, width: 1024, height: 1024 },
  logo: { src: logo, width: 2048, height: 615 },
  logoOnDark: { src: logoOnDark, width: 2048, height: 615 },
} as const;
