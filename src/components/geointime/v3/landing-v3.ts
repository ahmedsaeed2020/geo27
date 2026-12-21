import logoNav from "@/assets/geointime/v3/logo.png";
import logoOnDark from "@/assets/geointime/v3/logo-on-dark.png";
import presenceSite from "@/assets/geointime/v3/presence-site.webp";
import fieldTeam from "@/assets/geointime/v3/field-team.webp";
import hrManager from "@/assets/geointime/v3/hr-manager.webp";
import decisionSupervisor from "@/assets/geointime/v3/decision-supervisor.webp";
import sitesTeams from "@/assets/geointime/v3/sites-teams.webp";
import tasksExecution from "@/assets/geointime/v3/tasks-execution.webp";
import warehouseTeam from "@/assets/geointime/v3/warehouse-team.webp";
import siteWalk from "@/assets/geointime/v3/site-walk.webp";
import arrival from "@/assets/geointime/v3/arrival.webp";
import bandEvidence from "@/assets/geointime/v3/band-evidence.webp";
import uiOperations from "@/assets/geointime/v3/ui-operations.webp";
import uiMap from "@/assets/geointime/v3/ui-map.webp";
import uiHr from "@/assets/geointime/v3/ui-hr.webp";
import uiTime from "@/assets/geointime/v3/ui-time.webp";
import uiLocation from "@/assets/geointime/v3/ui-location.webp";
import uiOvertime from "@/assets/geointime/v3/ui-overtime.webp";
import uiPayroll from "@/assets/geointime/v3/ui-payroll.webp";
import uiTasks from "@/assets/geointime/v3/ui-tasks.webp";
import uiEvidence from "@/assets/geointime/v3/ui-evidence.webp";
import gitHome from "@/assets/geointime/v3/GIT-00-WEB-Home-Dashboard.jpg";
import gitTask from "@/assets/geointime/v3/GIT-02-MOBILE-Task-Checklist.jpg";
import gitShifts from "@/assets/geointime/v3/GIT-03-WEB-Shift-Templates.jpg";
import gitAttendance from "@/assets/geointime/v3/GIT-03-WEB-Site-Attendance.jpg";
import gitApprovals from "@/assets/geointime/v3/GIT-04-WEB-Approvals.jpg";
import gitTime from "@/assets/geointime/v3/GIT-04-WEB-Time-Records.jpg";
import gitClock from "@/assets/geointime/v3/GIT-05-MOBILE-Clock-In-State.jpg";

export const V3_LOGO_NAV = { src: logoNav, width: 973, height: 335 };
export const V3_LOGO_DARK = { src: logoOnDark, width: 2048, height: 615 };
export const V3_LOGO = V3_LOGO_DARK;

export type V3Photo = { src: string; width: number; height: number };

const photo = (src: string, width: number, height: number): V3Photo => ({ src, width, height });

export const V3_PHOTOS = {
  presenceSite: photo(presenceSite, 1024, 1024),
  fieldTeam: photo(fieldTeam, 1024, 1536),
  hrManager: photo(hrManager, 1088, 1920),
  decisionSupervisor: photo(decisionSupervisor, 1024, 1024),
  sitesTeams: photo(sitesTeams, 1024, 1024),
  tasksExecution: photo(tasksExecution, 1024, 1024),
  warehouseTeam: photo(warehouseTeam, 1024, 1024),
  siteWalk: photo(siteWalk, 1152, 1536),
  arrival: photo(arrival, 1920, 1088),
  bandEvidence: photo(bandEvidence, 1920, 800),
  uiOperations: photo(uiOperations, 898, 610),
  uiMap: photo(uiMap, 757, 610),
  uiHr: photo(uiHr, 972, 618),
  uiTime: photo(uiTime, 787, 383),
  uiLocation: photo(uiLocation, 972, 618),
  uiOvertime: photo(uiOvertime, 828, 415),
  uiPayroll: photo(uiPayroll, 972, 618),
  uiTasks: photo(uiTasks, 940, 468),
  uiEvidence: photo(uiEvidence, 972, 618),
  gitHome: photo(gitHome, 900, 524),
  gitTask: photo(gitTask, 420, 838),
  gitShifts: photo(gitShifts, 900, 573),
  gitAttendance: photo(gitAttendance, 900, 573),
  gitApprovals: photo(gitApprovals, 900, 573),
  gitTime: photo(gitTime, 900, 573),
  gitClock: photo(gitClock, 420, 883),
} as const;

export const P = [
  {
    n: "01",
    tab: "نقطة العمل",
    title: "قريب من الموقع… مو يعني عند نقطة العمل.",
    a: "قريب من الموقع",
    b: "تم التحقق",
    photo: V3_PHOTOS.presenceSite,
    screen: V3_PHOTOS.gitClock,
    phone: true,
  },
  {
    n: "02",
    tab: "حضور الفرق",
    title: "عندك فريق بدون جوالات؟ حضور الفريق ما يتوقف.",
    a: "المشرف",
    b: "الفريق",
    photo: V3_PHOTOS.fieldTeam,
    screen: V3_PHOTOS.gitAttendance,
  },
  {
    n: "03",
    tab: "رؤية الموارد",
    title: "كم شاشة تحتاج عشان تعرف وضع الموظفين؟",
    a: "بيانات متفرقة",
    b: "رؤية أوضح",
    photo: V3_PHOTOS.hrManager,
    screen: V3_PHOTOS.gitHome,
  },
  {
    n: "04",
    tab: "جاهزية الرواتب",
    title: "كل آخر شهر… تجمع بيانات الرواتب من كم مكان؟",
    a: "حضور + طلبات",
    b: "جاهز للمراجعة",
    photo: V3_PHOTOS.decisionSupervisor,
    screen: V3_PHOTOS.gitTime,
  },
  {
    n: "05",
    tab: "تغطية المواقع",
    title: "الجدول كامل… بس الموقع متغطّي؟",
    a: "الجدول",
    b: "الفجوة",
    photo: V3_PHOTOS.sitesTeams,
    screen: V3_PHOTOS.gitAttendance,
  },
  {
    n: "06",
    tab: "إثبات العمل",
    title: "المهمة اتقفلت… بس وين تفاصيل التنفيذ؟",
    a: "تنفيذ",
    b: "دليل",
    photo: V3_PHOTOS.tasksExecution,
    screen: V3_PHOTOS.gitTask,
    phone: true,
  },
  {
    n: "07",
    tab: "مخاطر التشغيل",
    title: "العميل هو اللي يبلغك إن عندك مشكلة؟",
    a: "موقع حرج",
    b: "استثناء مفتوح",
    photo: V3_PHOTOS.warehouseTeam,
    screen: V3_PHOTOS.uiOperations,
  },
  {
    n: "08",
    tab: "خريطة المواقع",
    title: "عندك مواقع كثير… عارف وين تحتاج تتدخل؟",
    a: "كل المواقع",
    b: "يحتاج تدخل",
    photo: V3_PHOTOS.siteWalk,
    screen: V3_PHOTOS.uiMap,
  },
  {
    n: "09",
    tab: "الطلبات والموافقات",
    title: "وافقت على إجازة… شايف أثرها على الشفت؟",
    a: "طلب معتمد",
    b: "أثر على الشفت",
    photo: V3_PHOTOS.arrival,
    screen: V3_PHOTOS.gitApprovals,
  },
  {
    n: "10",
    tab: "Employee 360",
    title: "بيانات الموظف وعقوده وشهاداته… موجودة في كم ملف؟",
    a: "وثائق",
    b: "Employee 360",
    photo: V3_PHOTOS.bandEvidence,
    screen: V3_PHOTOS.uiHr,
  },
] as const;

export const H = [
  {
    t: "الحضور",
    img: V3_PHOTOS.gitAttendance,
    p: V3_PHOTOS.presenceSite,
    on: 1,
    note: "حضور كل موقع وكل وردية في سجل واحد قابل للمراجعة، بطرق تسجيل مناسبة لطبيعة الموقع.",
  },
  {
    t: "الطلبات والموافقات",
    img: V3_PHOTOS.gitApprovals,
    p: V3_PHOTOS.decisionSupervisor,
    on: 3,
    note: "راجع الطلب ومساره، وشاهد ما يرتبط بالحضور والجدول قبل الموافقة.",
  },
  {
    t: "Employee 360",
    img: V3_PHOTOS.uiHr,
    p: V3_PHOTOS.hrManager,
    on: 0,
    note: "ملف موظف موحد: البيانات، العقود، المؤهلات، الصلاحيات، والربط بالفرق والمواقع.",
  },
  {
    t: "جاهزية الرواتب",
    img: V3_PHOTOS.gitTime,
    p: V3_PHOTOS.arrival,
    on: 2,
    note: "الحضور والطلبات والاستثناءات في مدخلات قابلة للمراجعة قبل التصدير.",
  },
] as const;

export const O = [
  {
    t: "المواقع",
    desk: V3_PHOTOS.gitHome,
    ph: V3_PHOTOS.gitClock,
    photo: V3_PHOTOS.siteWalk,
    chip: "موقع يحتاج تدخل",
    bad: true,
    h: "كل المواقع في صورة واحدة",
    b: "حالة كل موقع ووجود القوى العاملة وما يرتبط به من مهام.",
  },
  {
    t: "التغطية",
    desk: V3_PHOTOS.gitAttendance,
    ph: V3_PHOTOS.gitClock,
    photo: V3_PHOTOS.warehouseTeam,
    chip: "فجوة تغطية",
    bad: true,
    h: "المطلوب، المجدول، والحاضر",
    b: "فجوات التغطية تظهر قبل الشكوى، والقرار يبقى للمشرف.",
  },
  {
    t: "المهام",
    desk: V3_PHOTOS.uiTasks,
    ph: V3_PHOTOS.gitTask,
    photo: V3_PHOTOS.tasksExecution,
    chip: "مهمة مفتوحة",
    bad: true,
    h: "التكليف والتنفيذ",
    b: "المهمة مربوطة بالموقع والمسؤول والوقت.",
  },
  {
    t: "إثبات التنفيذ",
    desk: V3_PHOTOS.uiEvidence,
    ph: V3_PHOTOS.gitTask,
    photo: V3_PHOTOS.fieldTeam,
    chip: "دليل التنفيذ مرفق",
    bad: false,
    h: "من «تم» إلى دليل",
    b: "حالة التنفيذ والتاريخ والأدلة المتاحة حسب الإعداد.",
  },
  {
    t: "الخريطة التشغيلية",
    desk: V3_PHOTOS.uiMap,
    ph: V3_PHOTOS.gitClock,
    photo: V3_PHOTOS.sitesTeams,
    chip: "3 مواقع تحتاج متابعة",
    bad: true,
    h: "رؤية جغرافية للتشغيل",
    b: "من الخريطة إلى تفاصيل الموقع بضغطة.",
  },
] as const;

export const S = [
  ["مركز العمليات", V3_PHOTOS.uiOperations],
  ["الخريطة التشغيلية", V3_PHOTOS.uiMap],
  ["الموارد البشرية", V3_PHOTOS.uiHr],
  ["سجل الوقت", V3_PHOTOS.uiTime],
  ["الموقع والحضور", V3_PHOTOS.uiLocation],
  ["الإضافي", V3_PHOTOS.uiOvertime],
  ["الرواتب", V3_PHOTOS.uiPayroll],
  ["المهام", V3_PHOTOS.uiTasks],
  ["إثبات التنفيذ", V3_PHOTOS.uiEvidence],
  ["الموافقات", V3_PHOTOS.gitApprovals],
  ["حضور الموقع", V3_PHOTOS.gitAttendance],
  ["قوالب الورديات", V3_PHOTOS.gitShifts],
] as const;

export const CONV_BADGES = [
  { label: "الحضور", img: V3_PHOTOS.presenceSite },
  { label: "المواقع", img: V3_PHOTOS.sitesTeams },
  { label: "المهام", img: V3_PHOTOS.tasksExecution },
] as const;

export const HERO_DUR = 5200;
export const HERO_RX = 410;
export const HERO_RY = 262;
const HERO_ANGS = [-50, -25, 0, 25, 50];

export function heroThumbPos(index: number) {
  const right = index < 5;
  const a = (HERO_ANGS[index % 5]! * Math.PI) / 180;
  return {
    dx: (right ? 1 : -1) * HERO_RX * Math.cos(a),
    dy: HERO_RY * Math.sin(a),
    right,
  };
}
