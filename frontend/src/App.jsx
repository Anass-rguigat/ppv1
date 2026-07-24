import { Suspense } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import Layout from "./components/Layout";
import PublicRouteErrorBoundary from "./components/PublicRouteErrorBoundary";
import ProtectedRoute from "./ims/ProtectedRoute";
import PageLoader from "./components/PageLoader";
import ImsUnknownRouteRedirect from "./pages/ims/ImsUnknownRouteRedirect";
import * as Pages from "./app/lazyPages";
export default function App() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
      {/* Portail public — navbar / footer */}
      <Route element={<Layout />}>
        <Route path="/" element={<Pages.HomePage />} />
        <Route
          path="/politiques/domaines"
          element={
            <PublicRouteErrorBoundary>
              <Pages.DomainDashboardPage />
            </PublicRouteErrorBoundary>
          }
        />
        <Route
          path="/politiques/domaines/:domainSlug"
          element={
            <PublicRouteErrorBoundary>
              <Pages.DomainDashboardPage />
            </PublicRouteErrorBoundary>
          }
        />
        <Route
          path="/politiques/domaines/:domainSlug/:policySlug"
          element={
            <PublicRouteErrorBoundary>
              <Pages.DomainDashboardPage />
            </PublicRouteErrorBoundary>
          }
        />
        <Route path="/politiques/ministeres" element={<Pages.MinistereDashboardPage />} />
        <Route path="/politiques/ministeres/:ministrySlug" element={<Pages.MinistereDashboardPage />} />
        <Route path="/politiques/ministeres/:ministrySlug/:policySlug" element={<Pages.MinistereDashboardPage />} />
        <Route path="/indicateurs/domaines/:domaine" element={<Navigate to="/politiques/domaines" replace />} />
        <Route path="/indicateurs/region" element={<Navigate to="/politiques/domaines" replace />} />
        <Route path="/outils/cartographie" element={<Pages.InterdependancesPage />} />
        <Route path="/outils/interdependences" element={<Pages.MatriceInterdependances />} />
        <Route path="/outils/matrice" element={<Pages.PartiesPrenantesPage />} />
        <Route path="/outils/matrices" element={<Pages.MatriceInterdependances />} />
        <Route path="/outils/matrice-risques" element={<Pages.MatriceRisques />} />
        <Route path="/e-learning" element={<Pages.PlaceholderPage title="E-learning" />} />
      </Route>

      {/* Connexion IMS — chrome public */}
      <Route path="/ims/login" element={<Layout />}>
        <Route index element={<Pages.IMSLoginPage />} />
      </Route>

      {/* Application IMS — shell dédié (pas de Layout public) */}
      <Route
        path="/ims"
        element={
          <ProtectedRoute>
            <Pages.IMSLayout />
          </ProtectedRoute>
        }
      >
          <Route index element={<Pages.ImsHomeRedirect />} />
          <Route path="access-denied" element={<Pages.ImsAccessDeniedPage />} />
          <Route
            path="dashboard"
            element={
              <ProtectedRoute requiredPermission="dashboard:read">
                <Pages.ImsDashboardHome />
              </ProtectedRoute>
            }
          />
          <Route path="cncpp" element={<ProtectedRoute><Pages.CncppPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1" element={<ProtectedRoute><Pages.CncppPhase1Page /></ProtectedRoute>} />
          <Route path="cncpp/phase1/guide" element={<ProtectedRoute requireCncppGuidedTour><Pages.Phase1ProcedureGuidePage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuidePolitiquePage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/verifier-politique" element={<ProtectedRoute requireCncppWrite><Pages.CadrageGuidePolitiqueVerificationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/objectifs" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideObjectifsPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/verifier-objectifs" element={<ProtectedRoute requireCncppWrite><Pages.CadrageGuideObjectifsVerificationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/validation-etape-1" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideValidationStep1Page /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/validation-etape-2" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideValidationStep2Page /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/champ-application" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideChampApplicationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/verifier-champ-application" element={<ProtectedRoute requireCncppWrite><Pages.CadrageGuideChampApplicationVerificationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/interdependances-etape-1" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideInterdependancesStep1Page /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/interdependances-etape-2" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideInterdependancesStep2Page /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/interdependances-formulaire" element={<ProtectedRoute requireCncppWrite><Pages.CadrageGuideInterdependancesFormPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/verifier-interdependances" element={<ProtectedRoute requireCncppWrite><Pages.CadrageGuideInterdependancesVerificationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/interdependances-pdf" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideInterdependancesPdfPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/validation-finale-etape-1" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideValidationFinaleStep1Page /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/validation-finale-etape-2" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideValidationFinaleStep2Page /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/mise-en-oeuvre-gouvernance" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideGouvernancePage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/verifier-gouvernance" element={<ProtectedRoute requireCncppWrite><Pages.CadrageGuideGouvernanceVerificationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/parties-prenantes-etape-1" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuidePartiesPrenantesStep1Page /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/parties-prenantes-etape-2" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuidePartiesPrenantesStep2Page /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/parties-prenantes-formulaire" element={<ProtectedRoute requireCncppWrite><Pages.CadrageGuidePartiesPrenantesFormPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/verifier-parties-prenantes" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuidePartiesPrenantesVerificationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/parties-prenantes-pdf" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuidePartiesPrenantesPdfPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/risques-etape-1" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideRisquesStep1Page /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/risques-etape-2" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideRisquesStep2Page /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/risques-formulaire" element={<ProtectedRoute requireCncppWrite><Pages.CadrageGuideRisquesFormPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/verifier-risques" element={<ProtectedRoute requireCncppWrite><Pages.CadrageGuideRisquesVerificationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/risques-pdf" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideRisquesPdfPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/document-cadrage-pdf" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideDocumentCadragePdfPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/cadrage-guide/termine" element={<ProtectedRoute requireCncppGuidedTour><Pages.CadrageGuideTerminePage /></ProtectedRoute>} />
          <Route
            path="cncpp/phase1/problematiques-et-objectifs/list"
            element={<ProtectedRoute><Pages.ProblematiquesEtObjectifsListPage /></ProtectedRoute>}
          />
          <Route path="cncpp/phase1/problematiques/:id" element={<ProtectedRoute><Pages.ProblematiquesDetailPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/problematiques" element={<ProtectedRoute requireCncppWrite><Pages.ProblematiquesPage /></ProtectedRoute>} />
          <Route path="cncpp/phase2" element={<ProtectedRoute><Pages.CncppPhase2Page /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuidePolitiquePage /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/verifier-politique" element={<ProtectedRoute requireCncppWrite><Pages.ElaborationGuidePolitiqueVerificationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/evaluation-etape-1" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuideEvaluationStep1Page /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/evaluation-etape-2" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuideEvaluationStep2Page /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/evaluation-etape-3" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuideEvaluationStep3Page /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/evaluation-formulaire" element={<ProtectedRoute requireCncppWrite><Pages.ElaborationGuideEvaluationFormPage /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/evaluation-pdf" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuideEvaluationPdfPage /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/formalisation-etape-1" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuideFormalisationStep1Page /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/formalisation-etape-2" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuideFormalisationStep2Page /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/formalisation-etape-3" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuideFormalisationStep3Page /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/formalisation-etape-4" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuideFormalisationStep4Page /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/formalisation-formulaire" element={<ProtectedRoute requireCncppWrite><Pages.FormalisationExAnteFormPage /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/formalisation-pdf" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuideFormalisationPdfPage /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/document-elaboration-pdf" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuideDocumentElaborationPdfPage /></ProtectedRoute>} />
          <Route path="cncpp/phase2/elaboration-guide/termine" element={<ProtectedRoute requireCncppGuidedTour><Pages.ElaborationGuideTerminePage /></ProtectedRoute>} />
          <Route
            path="cncpp/phase2/evaluation-ex-ante"
            element={<ProtectedRoute><Pages.EvaluationExAntePage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase2/evaluation-note/verification"
            element={<ProtectedRoute requireCncppWrite><Pages.EvaluationNoteVerificationPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase2/evaluation-note/list"
            element={<ProtectedRoute><Pages.EvaluationNoteListPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase2/evaluation-note/:id"
            element={<ProtectedRoute><Pages.EvaluationNoteDetailPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase2/evaluation-note"
            element={<ProtectedRoute requireCncppWrite><Pages.EvaluationNoteFormPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase2/formalisation-ex-ante/verification"
            element={<ProtectedRoute requireCncppWrite><Pages.FormalisationExAnteVerificationPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase2/formalisation-ex-ante/list"
            element={<ProtectedRoute><Pages.FormalisationExAnteListPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase2/formalisation-ex-ante/:id"
            element={<ProtectedRoute><Pages.FormalisationExAnteDetailPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase2/formalisation-ex-ante"
            element={<ProtectedRoute requireCncppWrite><Pages.FormalisationExAnteFormPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase2/formalisation"
            element={<ProtectedRoute><Pages.FormalisationPage /></ProtectedRoute>}
          />
          <Route path="cncpp/phase3" element={<ProtectedRoute><Pages.CncppPhase3Page /></ProtectedRoute>} />
          <Route path="cncpp/phase3/adoption-guide" element={<ProtectedRoute requireCncppGuidedTour><Pages.AdoptionGuidePolitiquePage /></ProtectedRoute>} />
          <Route path="cncpp/phase3/adoption-guide/verifier-politique" element={<ProtectedRoute requireCncppWrite><Pages.AdoptionGuidePolitiqueVerificationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase3/adoption-guide/checklist-etape-1" element={<ProtectedRoute requireCncppGuidedTour><Pages.AdoptionGuideChecklistStep1Page /></ProtectedRoute>} />
          <Route path="cncpp/phase3/adoption-guide/checklist-etape-2" element={<ProtectedRoute requireCncppGuidedTour><Pages.AdoptionGuideChecklistStep2Page /></ProtectedRoute>} />
          <Route path="cncpp/phase3/adoption-guide/checklist-etape-3" element={<ProtectedRoute requireCncppGuidedTour><Pages.AdoptionGuideChecklistStep3Page /></ProtectedRoute>} />
          <Route path="cncpp/phase3/adoption-guide/checklist-formulaire" element={<ProtectedRoute requireCncppWrite><Pages.ChecklistAdoptionFormPage /></ProtectedRoute>} />
          <Route path="cncpp/phase3/adoption-guide/checklist-verification" element={<ProtectedRoute requireCncppWrite><Pages.ChecklistAdoptionVerificationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase3/adoption-guide/checklist-pdf" element={<ProtectedRoute requireCncppGuidedTour><Pages.AdoptionGuideChecklistPdfPage /></ProtectedRoute>} />
          <Route path="cncpp/phase3/adoption-guide/termine" element={<ProtectedRoute requireCncppGuidedTour><Pages.AdoptionGuideTerminePage /></ProtectedRoute>} />
          <Route
            path="cncpp/phase3/checklist"
            element={<ProtectedRoute><Pages.ChecklistPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase3/checklist-adoption/verification"
            element={<ProtectedRoute requireCncppWrite><Pages.ChecklistAdoptionVerificationPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase3/checklist-adoption/list"
            element={<ProtectedRoute><Pages.ChecklistAdoptionListPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase3/checklist-adoption/:id"
            element={<ProtectedRoute><Pages.ChecklistAdoptionDetailPage /></ProtectedRoute>}
          />
          <Route
            path="cncpp/phase3/checklist-adoption"
            element={<ProtectedRoute requireCncppWrite><Pages.ChecklistAdoptionFormPage /></ProtectedRoute>}
          />
          <Route path="cncpp/phase4" element={<ProtectedRoute><Pages.CncppPhase4Page /></ProtectedRoute>} />
          <Route path="cncpp/phase5" element={<ProtectedRoute><Pages.CncppPhase5Page /></ProtectedRoute>} />

          {/* Phase 1 activities */}
          <Route path="cncpp/phase1/politiques-publiques/list" element={<ProtectedRoute><Pages.PolitiquesPubliquesListPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/politiques-publiques/new" element={<ProtectedRoute requireCncppWrite><Pages.PolitiquesPubliquesNewPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/politiques-publiques/:id/edit" element={<ProtectedRoute requireCncppWrite><Pages.PolitiquesPubliquesEditPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/politiques-publiques/:id" element={<ProtectedRoute><Pages.PolitiquesPubliquesDetailPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/interdependances" element={<ProtectedRoute><Pages.InterdependancesCartographie /></ProtectedRoute>} />
          <Route path="cncpp/phase1/interdependances/list" element={<ProtectedRoute><Pages.InterdependancesListPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/interdependances/:id" element={<ProtectedRoute><Pages.InterdependancesDetailPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/parties-prenantes" element={<ProtectedRoute><Pages.PartiesPrenantesCartographie /></ProtectedRoute>} />
          <Route path="cncpp/phase1/parties-prenantes/list" element={<ProtectedRoute><Pages.PartiesPrenantesListPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/parties-prenantes/:id" element={<ProtectedRoute><Pages.PartiesPrenantesDetailPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/risques" element={<ProtectedRoute><Pages.RisquesEvaluation /></ProtectedRoute>} />
          <Route path="cncpp/phase1/risques/list" element={<ProtectedRoute><Pages.RisquesListPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/risques/:id" element={<ProtectedRoute><Pages.RisquesDetailPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/validation/verification-saisie" element={<ProtectedRoute requireCncppWrite><Pages.BridgeActivityVerificationPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/validation" element={<ProtectedRoute><Pages.CadrageValidation /></ProtectedRoute>} />
          <Route path="cncpp/phase1/validation/list" element={<ProtectedRoute><Pages.ValidationCadrageListPage /></ProtectedRoute>} />
          <Route path="cncpp/phase1/validation/:id" element={<ProtectedRoute><Pages.ValidationCadrageDetailPage /></ProtectedRoute>} />
          <Route path="users/new" element={<ProtectedRoute requiredPermission="users:create"><Pages.ImsUserNewPage /></ProtectedRoute>} />
          <Route
            path="users/:userId/edit"
            element={
              <ProtectedRoute requiredPermission="users:update">
                <Pages.ImsUserEditPage />
              </ProtectedRoute>
            }
          />
          <Route path="users/:userId" element={<ProtectedRoute requiredPermission="users:read"><Pages.ImsUserDetailPage /></ProtectedRoute>} />
          <Route path="users" element={<ProtectedRoute requiredPermission="users:read"><Pages.ImsUsersListPage /></ProtectedRoute>} />
          <Route path="departments/new" element={<ProtectedRoute requiredPermission="departments:create"><Pages.ImsDepartmentNewPage /></ProtectedRoute>} />
          <Route
            path="departments/:departmentId/edit"
            element={
              <ProtectedRoute requiredPermission="departments:update">
                <Pages.ImsDepartmentEditPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="departments/:departmentId"
            element={
              <ProtectedRoute requiredPermission="departments:read">
                <Pages.ImsDepartmentDetailPage />
              </ProtectedRoute>
            }
          />
          <Route path="departments" element={<ProtectedRoute requiredPermission="departments:read"><Pages.ImsDepartmentsListPage /></ProtectedRoute>} />
          <Route path="archive/departments" element={<Navigate to="/ims/departments?mode=archive" replace />} />
          <Route path="archive" element={<Navigate to="/ims/departments" replace />} />
          <Route path="notifications" element={<ProtectedRoute requiredPermission="notifications:read"><Pages.ImsNotificationsPage /></ProtectedRoute>} />
          <Route path="logs/:logId" element={<ProtectedRoute requiredPermission="logs:read"><Pages.ImsLogDetailPage /></ProtectedRoute>} />
          <Route path="logs" element={<ProtectedRoute requiredPermission="logs:read"><Pages.ImsLogsPage /></ProtectedRoute>} />
          <Route path="observatoire/domaines/new" element={<ProtectedRoute requiredPermission="obs:domaines"><Pages.ObsDomainFormPage /></ProtectedRoute>} />
          <Route path="observatoire/domaines/:domainId/edit" element={<ProtectedRoute requiredPermission="obs:domaines"><Pages.ObsDomainFormPage /></ProtectedRoute>} />
          <Route path="observatoire/domaines" element={<ProtectedRoute requiredPermission="obs:domaines"><Pages.ObsDomainsListPage /></ProtectedRoute>} />
          <Route path="observatoire/ministeres/new" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsMinistryFormPage /></ProtectedRoute>} />
          <Route path="observatoire/ministeres/:ministryId/edit" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsMinistryFormPage /></ProtectedRoute>} />
          <Route path="observatoire/ministeres" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsMinistriesListPage /></ProtectedRoute>} />
          <Route path="observatoire/politiques/new" element={<ProtectedRoute requiredPermission="obs:indicateurs:write"><Pages.ObsPolicyNewPage /></ProtectedRoute>} />
          <Route path="observatoire/politiques/:policyId/edit" element={<ProtectedRoute requiredPermission="obs:indicateurs"><Pages.ObsPolicyEditPage /></ProtectedRoute>} />
          <Route path="observatoire/politiques/:policyId" element={<ProtectedRoute requiredPermission="obs:indicateurs"><Pages.ObsPolicyDetailPage /></ProtectedRoute>} />
          <Route path="observatoire/politiques" element={<ProtectedRoute requiredPermission="obs:indicateurs"><Pages.ObsPoliciesListPage /></ProtectedRoute>} />
          <Route path="observatoire/annees/new" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsYearFormPage /></ProtectedRoute>} />
          <Route path="observatoire/annees/:yearId/edit" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsYearFormPage /></ProtectedRoute>} />
          <Route path="observatoire/annees" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsYearsListPage /></ProtectedRoute>} />
          <Route path="observatoire/actualites/new" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsPortalNewsFormPage /></ProtectedRoute>} />
          <Route path="observatoire/actualites/:itemId/edit" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsPortalNewsFormPage /></ProtectedRoute>} />
          <Route path="observatoire/actualites" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsPortalNewsListPage /></ProtectedRoute>} />
          <Route path="observatoire/contenu/:pageKey" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsPortalContentEditPage /></ProtectedRoute>} />
          <Route path="observatoire/cartographie/domaines/new" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsCartographyDomainEditPage /></ProtectedRoute>} />
          <Route path="observatoire/cartographie/domaines/:domainId/edit" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsCartographyDomainEditPage /></ProtectedRoute>} />
          <Route path="observatoire/cartographie/domaines" element={<ProtectedRoute requiredPermission="obs:manage"><Pages.ObsCartographyDomainsListPage /></ProtectedRoute>} />
          <Route path="observatoire/interdependances/*" element={<Navigate to="/ims/cncpp/phase1/interdependances/list" replace />} />
          <Route path="observatoire/parties-prenantes/*" element={<Navigate to="/ims/cncpp/phase1/parties-prenantes/list" replace />} />
          <Route path="observatoire/risques/*" element={<Navigate to="/ims/cncpp/phase1/risques/list" replace />} />
          {/* IMS 404 — évite de retomber sur la page publique via le catch-all global */}
          <Route path="*" element={<ImsUnknownRouteRedirect />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
    </Suspense>
  );
}
