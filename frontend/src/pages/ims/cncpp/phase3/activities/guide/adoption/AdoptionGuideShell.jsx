import PhaseGuideShell from "../../../../_shared/guide/PhaseGuideShell";
import { ADOPTION_GUIDE_SHELL_PROPS } from "./adoptionGuideConfig";

export default function AdoptionGuideShell(props) {
  return <PhaseGuideShell {...ADOPTION_GUIDE_SHELL_PROPS} {...props} />;
}
