import PhaseGuideShell from "../../../../_shared/guide/PhaseGuideShell";
import { ELABORATION_GUIDE_SHELL_PROPS } from "./elaborationGuideConfig";

export default function ElaborationGuideShell(props) {
  return <PhaseGuideShell {...ELABORATION_GUIDE_SHELL_PROPS} {...props} />;
}
