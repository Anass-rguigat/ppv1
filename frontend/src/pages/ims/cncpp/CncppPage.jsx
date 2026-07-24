import React from "react";
import { useNavigate } from "react-router-dom";
import { Star, MousePointer, ChevronRight } from "lucide-react";

/**
 * CncppPage - Institutional Snake Roadmap (Optimized Vertical Space)
 * 
 * Space Optimization:
 * - Reduced the 'roadmap-stage' container height from 800px to 580px.
 * - This eliminates the massive empty gap between the final phase and the footer banner.
 * - Tightened margins for a more cohesive, high-density professional layout.
 */
export default function CncppPage() {
  const navigate = useNavigate();

  return (
    <div className="cncpp-container select-text bg-white overflow-x-hidden">
      <style>{`
        .cncpp-container {
          margin: -24px -32px; /* Restore dashboard offsets to remove outer gaps */
          padding: 8px 32px 40px; /* Tight top padding, balanced side padding */
          min-height: 100vh;
        }

        .cncpp-content {
          width: 100%;
          max-width: 1400px;
          margin: 0 auto;
        }


        /* Group Stacking Logic */
        .phase-group {
          position: relative;
          z-index: 10;
          transition: z-index 0s;
        }

        .phase-group:has(.phase-item:hover) {
          z-index: 50;
        }

        /* Unified Ribbon Container */
        .phase-ribbon-content {
          position: absolute;
          inset: 0;
          pointer-events: none;
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          filter: drop-shadow(0 2px 4px rgba(0,0,0,0.05));
        }

        .phase-group:has(.phase-item:hover) .phase-ribbon-content {
          filter: brightness(1.15) drop-shadow(0 4px 12px rgba(0,0,0,0.15));
        }

        /* Individual Segments (Invisible interaction area but carries the color/shape) */
        .phase-item {
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          cursor: pointer;
          pointer-events: auto;
        }

        /* Subtle pulse for first-time discoverability */
        @keyframes subtle-pulse {
          0% { filter: brightness(1); }
          50% { filter: brightness(1.2); }
          100% { filter: brightness(1); }
        }
        .discover-pulse {
          animation: subtle-pulse 2s ease-in-out infinite;
        }

        .phase-circle {
          width: 22px;
          height: 22px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          color: white;
          font-size: 11px;
          font-weight: 700;
          flex-shrink: 0;
          margin-right: 14px;
        }

        .click-hint {
          opacity: 0;
          transform: translateX(-8px);
          transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
          font-size: 10px;
          background: rgba(255,255,255,0.15);
          backdrop-filter: blur(4px);
          padding: 3px 8px;
          border-radius: 6px;
          margin-left: 14px;
          display: flex;
          align-items: center;
          gap: 4px;
          font-weight: 500;
          border: 1px solid rgba(255,255,255,0.2);
          white-space: nowrap;
        }

        .phase-group:has(.phase-item:hover) .click-hint {
          opacity: 1;
          transform: translateX(0);
        }

        /* Fluid Roadmap Logic */
        .roadmap-stage {
          position: relative;
          width: 100%;
          height: 580px;
          margin-top: 30px;
        }

        .desc-card {
          position: absolute;
          background: white;
          border: 1px solid #E2E8F0;
          border-radius: 8px;
          display: flex;
          align-items: center;
          padding: 10px 24px;
          box-shadow: 0 1px 3px rgba(0,0,0,0.05);
          z-index: 30;
          width: 55%;
          transform: translateY(-50%);
          transition: all 0.3s ease;
        }

        @media (max-width: 1023px) {
          .cncpp-container {
            padding: 24px 20px;
            margin: 0;
          }

          .roadmap-stage {
            height: auto !important;
            display: flex;
            flex-direction: column;
            gap: 40px;
            margin-top: 20px;
          }

          .phase-group {
            position: relative !important;
            display: flex !important;
            flex-direction: column !important;
            z-index: 1 !important;
          }

          .phase-ribbon-content {
            position: relative !important;
            display: flex;
            flex-direction: column;
            gap: 12px;
            filter: none !important;
          }

          .phase-item {
            position: relative !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: 48px !important;
            clip-path: none !important;
            border-radius: 8px !important;
            justify-content: flex-start !important;
            padding: 0 20px !important;
            font-size: 14px !important;
            pointer-events: auto !important;
          }

          .desc-card {
            position: relative !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            transform: none !important;
            margin-top: 12px;
            border: none !important;
            background: #F8FAFC !important;
            padding: 16px 20px !important;
            box-shadow: none !important;
          }

          .phase-circle {
            margin-right: 12px !important;
          }

          .mobile-hide {
            display: none !important;
          }

          .click-hint {
            margin-left: auto !important;
            opacity: 1 !important;
            transform: none !important;
            background: rgba(255,255,255,0.2) !important;
          }
        }
      `}</style>

      <div className="cncpp-content">

        <div className="mb-6 flex items-end justify-between relative">
          <div className="relative">
            <div className="flex items-center gap-3 mb-2">
              <div className="h-1 w-12 bg-[#0B4A2D] rounded-full"></div>
              <span className="text-[#0B4A2D] font-bold text-xs tracking-[0.2em] uppercase">Roadmap Stratégique</span>
            </div>
            <h1 className="text-4xl font-extrabold text-[#002B24] tracking-tight relative inline-block">
              Roadmap CNCPP
            </h1>
            <p className="text-slate-500 mt-4 max-w-2xl text-[15px] leading-relaxed">
              Découvrez le parcours de conception de la <span className="font-semibold text-slate-700 underline decoration-[#398B84]/30">Politique Publique Stratégique</span>.
              Cliquez sur les différentes phases pour approfondir chaque étape du processus.
            </p>
          </div>

          <div className="bg-[#0B4A2D]/5 border border-[#0B4A2D]/10 rounded-full px-4 py-2 flex items-center gap-2 mb-2">
            <MousePointer size={14} className="text-[#0B4A2D]" />
            <span className="text-[#0B4A2D] font-semibold text-xs tracking-wide uppercase">Parcours Interactif</span>
          </div>
        </div>

        {/* FLUID ROADMAP CONTAINER */}
        <div className="roadmap-stage">

          {/* --- ROW 1 (Right ->) --- */}
          <div className="phase-group">
            <div className="phase-ribbon-content">
              <div
                className="phase-item discover-pulse absolute left-0 top-[80px] h-[40px] w-[55%] bg-[#0B4A2D] flex items-center justify-center text-white font-semibold text-[15px] tracking-tight z-10 p-0 leading-none"
                style={{ clipPath: 'polygon(0% 0%, 18px 50%, 0% 100%, calc(100% - 18px) 100%, 100% 50%, calc(100% - 18px) 0%)' }}
                onClick={() => navigate('/ims/cncpp/phase1')}
              >
                Phase 1 : Cadrage
                <div className="click-hint">
                  Consulter <ChevronRight size={10} />
                </div>
              </div>
            </div>
            <div className="desc-card left-[10%] top-[40px]">
              <div className="phase-circle bg-[#0B4A2D]">1</div>
              <p className="text-slate-500 italic text-[11px] leading-[1.4] flex-1 text-center">
                Cadrage détaillé et participatif qui modélise les interdépendances entre la nouvelle PPS et les autres PPS, précise sa
                gouvernance et ses objectifs et qui est <strong className="text-slate-800 font-bold">formalisé en note de cadrage</strong>
              </p>
            </div>
          </div>

          <div className="phase-group">
            <div className="phase-ribbon-content">
              <div
                className="phase-item absolute left-[calc(55%-6px)] top-[80px] h-[40px] w-[31%] bg-[#398B84] flex items-center justify-center text-white font-semibold text-[15px] tracking-tight z-10 p-0 leading-none"
                style={{ clipPath: 'polygon(0% 0%, 18px 50%, 0% 100%, 100% 100%, 100% 0%)' }}
                onClick={() => navigate('/ims/cncpp/phase2')}
              >
                Phase 2 : Élaboration
                <div className="click-hint">
                  Consulter <ChevronRight size={10} />
                </div>
              </div>
              <svg
                className="phase-item mobile-hide absolute left-[85%] top-[80px] w-[15%] h-[160px] z-20 overflow-visible block"
                preserveAspectRatio="none" viewBox="0 0 100 160" shapeRendering="geometricPrecision"
                onClick={() => navigate('/ims/cncpp/phase2')}
              >
                <path d="M 0 0 H 20 Q 90 0 90 80 Q 90 160 20 160 H 0 V 120 H 20 Q 55 120 55 80 Q 55 40 20 40 H 0 Z" fill="#398B84" />
              </svg>
              <div
                className="phase-item mobile-hide absolute left-[calc(50.5%-6px)] top-[200px] h-[40px] w-[36%] bg-[#398B84] z-10 p-0"
                style={{ clipPath: 'polygon(18px 0%, 0% 50%, 18px 100%, 100% 100%, 100% 0%)' }}
                onClick={() => navigate('/ims/cncpp/phase2')}
              ></div>
            </div>
            <div className="desc-card left-[30%] top-[160px]">
              <div className="phase-circle bg-[#398B84]">2</div>
              <p className="text-slate-500 italic text-[11px] leading-[1.4] flex-1 text-center">
                Elaboration de la PPS qui inclut de manière méthodique les territoires, qui s'appuie fortement sur la modélisation, qui établit
                des indicateurs clairs vers lesquels converger et dont la présentation <strong className="text-slate-800 font-bold">est standardisée sous la forme de policy note</strong>
              </p>
            </div>
          </div>


          {/* --- ROW 2 (Left <-) --- */}
          <div className="phase-group">
            <div className="phase-ribbon-content">
              <div
                className="phase-item absolute left-[14.5%] top-[200px] h-[40px] w-[36%] bg-[#0B4A2D] flex items-center justify-center text-white font-semibold text-[15px] tracking-tight z-10 p-0 leading-none"
                style={{ clipPath: 'polygon(0% 0%, 100% 0%, calc(100% - 18px) 50%, 100% 100%, 0% 100%)' }}
                onClick={() => navigate('/ims/cncpp/phase3')}
              >
                Phase 3 : Adoption
                <div className="click-hint">
                  Consulter <ChevronRight size={10} />
                </div>
              </div>
              <svg
                className="phase-item mobile-hide absolute left-0 top-[200px] w-[15.2%] h-[160px] z-20 overflow-visible block"
                preserveAspectRatio="none" viewBox="0 0 100 160" shapeRendering="geometricPrecision"
                onClick={() => navigate('/ims/cncpp/phase3')}
              >
                <path d="M 100 0 H 80 Q 10 0 10 80 Q 10 160 80 160 H 100 V 120 H 80 Q 45 120 45 80 Q 45 40 80 40 H 100 Z" fill="#0B4A2D" />
              </svg>
              <div
                className="phase-item mobile-hide absolute left-[14.5%] top-[320px] h-[40px] w-[10.5%] bg-[#0B4A2D] z-10 p-0"
                style={{ clipPath: 'polygon(0% 0%, calc(100% - 18px) 0%, 100% 50%, calc(100% - 18px) 100%, 0% 100%)' }}
                onClick={() => navigate('/ims/cncpp/phase3')}
              ></div>
            </div>
            <div className="desc-card left-[15%] top-[280px]">
              <div className="phase-circle bg-[#0B4A2D]">3</div>
              <p className="text-slate-500 italic text-[11px] leading-[1.4] flex-1 text-center">
                Processus d'adoption qui <strong className="text-slate-800 font-bold">réaffirme le rôle de la délibération en Conseil du gouvernement</strong> en l'outillant d'outils d'analyse
                tels que la <strong className="text-slate-800 font-bold">checklist d'analyse de la convergence</strong> et d'une <strong className="text-slate-800 font-bold">instance technique de validation</strong>
              </p>
            </div>
          </div>


          {/* --- ROW 3 (Right ->) --- */}
          <div className="phase-group">
            <div className="phase-ribbon-content">
              <div
                className="phase-item absolute left-[calc(25%-6px)] top-[320px] h-[40px] w-[61.5%] bg-[#398B84] flex items-center justify-center text-white font-semibold text-[15px] tracking-tight z-10 p-0 leading-none"
                style={{ clipPath: 'polygon(0% 0%, 18px 50%, 0% 100%, 100% 100%, 100% 0%)' }}
                onClick={() => navigate('/ims/cncpp/phase4')}
              >
                Phase 4 : Mise en œuvre et suivi
                <div className="click-hint">
                  Consulter <ChevronRight size={10} />
                </div>
              </div>
              <svg
                className="phase-item mobile-hide absolute left-[85%] top-[320px] w-[15%] h-[160px] z-20 overflow-visible block"
                preserveAspectRatio="none" viewBox="0 0 100 160" shapeRendering="geometricPrecision"
                onClick={() => navigate('/ims/cncpp/phase4')}
              >
                <path d="M 0 0 H 20 Q 90 0 90 80 Q 90 160 20 160 H 0 V 120 H 20 Q 55 120 55 80 Q 55 40 20 40 H 0 Z" fill="#398B84" />
              </svg>
              <div
                className="phase-item mobile-hide absolute left-[calc(75.5%-6px)] top-[440px] h-[40px] w-[11%] bg-[#398B84] z-10 p-0"
                style={{ clipPath: 'polygon(18px 0%, 0% 50%, 18px 100%, 100% 100%, 100% 0%)' }}
                onClick={() => navigate('/ims/cncpp/phase4')}
              ></div>
            </div>
            <div className="desc-card left-[30%] top-[400px]">
              <div className="phase-circle bg-[#398B84]">4</div>
              <p className="text-slate-500 italic text-[11px] leading-[1.4] flex-1 text-center pr-4">
                Mise en œuvre qui s'appuie sur une <strong className="text-slate-800 font-bold">gouvernance revisitée</strong> permettant une meilleure articulation entre les niveaux central
                et territorial et sur un dispositif de suivi rigoureux bien articulé avec l'architecture de la LOF
              </p>
            </div>
          </div>


          {/* --- ROW 4 (Left <-) --- */}
          <div className="phase-group">
            <div className="phase-ribbon-content">
              <div
                className="phase-item absolute left-[15%] top-[440px] h-[40px] w-[60.5%] bg-[#0B4A2D] flex items-center justify-center text-white font-semibold text-[15px] tracking-tight z-10 p-0 leading-none"
                style={{ clipPath: 'polygon(18px 0%, 0% 50%, 18px 100%, 100% 100%, calc(100% - 18px) 50%, 100% 0%)' }}
                onClick={() => navigate('/ims/cncpp/phase5')}
              >
                Phase 5 : Évaluation
                <div className="click-hint">
                  Consulter <ChevronRight size={10} />
                </div>
              </div>
            </div>
            <div className="desc-card left-[15%] top-[520px]">
              <div className="phase-circle bg-[#0B4A2D]">5</div>
              <p className="text-slate-500 italic text-[11px] leading-[1.4] flex-1 text-center pr-4">
                Un usage de l'évaluation systématique dès l'élaboration de PPS avec la standardisation des <strong className="text-slate-800 font-bold">plans de suivi-évaluation</strong> et
                qui s'inscrit dans une démarche d' <strong className="text-slate-800 font-bold">ajustement de la PPS avant le passage à l'échelle</strong> ainsi que d'amélioration continue
              </p>
            </div>
          </div>

        </div>

        {/* FOOTER BANNER */}
        <div className="mt-4 bg-[#F8FAFC] border border-[#F1F5F9] rounded-xl p-7 flex items-center gap-4 relative overflow-hidden w-full">
          <div className="w-7 h-7 bg-[#00402f] text-white rounded-full flex items-center justify-center flex-shrink-0 z-10">
            <Star size={14} fill="currentColor" />
          </div>
          <p className="text-[13.5px] text-slate-600 font-medium z-10">
            Chaque phase est essentielle et s'inscrit dans une logique d'amélioration continue pour des politiques publiques plus cohérentes et impactantes.
          </p>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="absolute right-[-10px] bottom-[-20px] opacity-[0.03] text-[#00402f] w-[140px] h-[140px] z-0">
            <circle cx="12" cy="12" r="10" /><circle cx="12" cy="12" r="6" /><circle cx="12" cy="12" r="2" />
            <line x1="22" y1="2" x2="12" y2="12" /><polyline points="16 2 22 2 22 8" />
          </svg>
        </div>

      </div>
    </div>
  );
}
