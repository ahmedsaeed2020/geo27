import accEg from "@/assets/personas/acc-eg-a.jpg";
import accSa from "@/assets/personas/acc-sa-a.jpg";
import accSaF from "@/assets/personas/acc-sa-f-a.jpg";
import advisor from "@/assets/personas/advisor-sa-a.jpg";
import cfo from "@/assets/personas/cfo-sa-a.jpg";
import hr from "@/assets/personas/hr-sa-a.jpg";
import owner from "@/assets/personas/owner-sa-a.jpg";
import pm from "@/assets/personas/pm-sa-a.jpg";
import proc from "@/assets/personas/proc-sa-a.jpg";
import retail from "@/assets/personas/retail-sa-a.jpg";
import sales from "@/assets/personas/sales-sa-a.jpg";
import wh from "@/assets/personas/wh-sa-a.jpg";

export const PERSONAS = {
  accEg: accEg,
  accSa: accSa,
  accSaF: accSaF,
  advisor: advisor,
  cfo: cfo,
  hr: hr,
  owner: owner,
  pm: pm,
  proc: proc,
  retail: retail,
  sales: sales,
  wh: wh,
} as const;

export type PersonaKey = keyof typeof PERSONAS;
