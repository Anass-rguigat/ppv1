import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { ChevronDown } from "lucide-react";
import { useObsRiskMatrix, useObsRisksNavigation } from "./useObsRisks";

// ─── DATA ────────────────────────────────────────────────────────────────────
const LABELS = { 1: "Faible", 2: "Moyen", 3: "Significatif", 4: "Élevé" };
const LABELS_SHORT = { 1: "F", 2: "M", 3: "S", 4: "E" };

const CATEGORIES = [
    "gouvernance", "économique", "technique",
    "social", "financier", "ESG", "transversal",
];

// Shared color used across cards
const UNIFORM_STAT_COLOR = "#065f46";

const RISK_TEXTS = {
    "1": {
        Faible: [
            "stabilité politique solide",
            "gouvernance transparente et éthique",
            "décisions prises et sécurisées",
            "aucun risque politique notable",
        ],
        "Modéré": [
            "contexte globalement stable",
            "priorités claires et soutenues",
            "lois anticorruption en place",
            "peu de risque de blocage politique",
        ],
        Substantiel: [
            "contexte instable ou post-conflit partiellement stabilisé",
            "priorités floues",
            "lois partiellement appliquées",
            "décisions politiques vulnérables aux revirements",
        ],
        "Élevé": [
            "forte instabilité politique ou gouvernance fragile",
            "décisions clés non prises ou contestées",
            "corruption endémique",
            "la politique publique menace des intérêts puissants",
        ],
    },
    "2": {
        Faible: [
            "gestion macroéconomique solide",
            "environnement favorable",
            "aucun risque significatif pour la politique publique",
        ],
        "Modéré": [
            "environnement macro généralement stable avec quelques vulnérabilités",
            "effets limités mais à surveiller",
        ],
        Substantiel: [
            "politiques fragiles",
            "dette élevée",
            "mesures gouvernementales incertaines",
            "risque notable d'impact négatif sur les résultats attendus",
        ],
        "Élevé": [
            "déséquilibres macroéconomiques notables",
            "institutions faibles",
            "inflation et instabilité élevées",
            "graves menaces pour les objectifs de la politique publique",
        ],
    },
    "8": {
        Faible: [
            "politiques solides, bien alignées, fondées sur des données probantes",
            "financement stable et gouvernance efficace",
        ],
        "Modéré": [
            "politiques globalement adéquates et viables",
            "quelques faiblesses de gouvernance ou de financement mais risques limités",
        ],
        Substantiel: [
            "stratégies floues",
            "financement incertain ou insuffisant",
            "faible cohérence avec les objectifs nationaux",
            "risques financiers à court terme",
        ],
        "Élevé": [
            "politiques sectorielles inadaptées, non financées, mal alignées avec les priorités nationales",
            "gouvernance sectorielle faible",
        ],
    },
    "4": {
        Faible: [
            "conception simple, bien fondée, maîtrisée par les acteurs",
            "hypothèses réalistes et bien ajustées",
        ],
        "Modéré": [
            "conception globalement solide, appuyée par des analyses suffisantes",
            "quelques limites techniques ou de calibrage",
        ],
        Substantiel: [
            "complexité notable, analyses limitées",
            "recours à des approches peu éprouvées",
            "dépendance à des facteurs externes",
        ],
        "Élevé": [
            "conception très complexe, mal étayée, basée sur des technologies non maîtrisées",
            "hypothèses de coût/temps irréalistes",
        ],
    },
    "3": {
        Faible: [
            "capacité solide",
            "systèmes bien rodés",
            "supervision efficace",
            "forte probabilité de durabilité des résultats",
        ],
        "Modéré": [
            "capacité généralement adéquate mais avec quelques lourdeurs administratives ou retards",
            "durabilité globalement assurée",
        ],
        Substantiel: [
            "capacité limitée",
            "systèmes peu utilisés",
            "coordination faible",
            "risques modérés de fraude et d'inefficacité",
        ],
        "Élevé": [
            "faible capacité",
            "absence de contrôle",
            "forte corruption",
            "risque sévère sur la mise en œuvre et la durabilité",
        ],
    },
    "6": {
        Faible: [
            "processus budgétaire robuste et prévisible",
            "contrôles efficaces",
            "conformité élevée",
            "audits et rapports produits en temps utile",
        ],
        "Modéré": [
            "quelques retards et lacunes dans le contrôle budgétaire",
            "respect global des règles et gestion partiellement fiable",
        ],
        Substantiel: [
            "failles importantes : retards budgétaires, faibles contrôles, rapports tardifs",
            "faible responsabilisation, règles souvent contournées",
        ],
        "Élevé": [
            "environnement budgétaire très faible",
            "retards chroniques",
            "fonds imprévisibles",
            "contrôles inexistants",
            "forte corruption et dérives fréquentes",
        ],
    },
    "7": {
        Faible: [
            "très peu ou pas de risques environnementaux ou sociaux",
            "empreinte limitée, sans effets négatifs attendus",
        ],
        "Modéré": [
            "risques présents mais modérés et bien connus",
            "effets limités et gérables, hors zones sensibles",
        ],
        Substantiel: [
            "risques notables mais plus ciblés",
            "impacts environnementaux ou sociaux possibles sur zones sensibles ou groupes vulnérables",
        ],
        "Élevé": [
            "risques climatiques, environnementaux ou sociaux graves, multiples et incontrôlables",
            "impacts forts sur populations vulnérables et stabilité sociale",
        ],
    },
    "5": {
        Faible: [
            "large soutien des parties prenantes",
            "très peu d'opposition",
            "coordination efficace entre les acteurs",
        ],
        "Modéré": [
            "quelques opposants peu influents",
            "objectifs globalement bien perçus",
            "soutiens majoritaires mais quelques tensions",
        ],
        Substantiel: [
            "opposition significative de certains groupes influents",
            "objectifs mal compris",
            "chevauchements avec des bailleurs et autres ministères",
        ],
        "Élevé": [
            "forte opposition bien organisée, soutenue publiquement",
            "risques élevés de blocage ou d'impact négatif sur la politique publique",
        ],
    },
};

/** Les 8 catégories standard — toujours affichées dans le tableau récapitulatif. */
const STANDARD_RISK_TABLE_ROWS = [
    { id: "1", title: "Politique et gouvernance" },
    { id: "2", title: "Macro-économique" },
    { id: "3", title: "Capacité institutionnelle de mise en œuvre et de durabilité" },
    { id: "4", title: "Conception technique" },
    { id: "5", title: "Parties prenantes" },
    { id: "6", title: "Gestion budgétaire" },
    { id: "7", title: "Environnement et social" },
    { id: "8", title: "Autres politiques et stratégies politiques ministérielles" },
];

function getRiskDefinitionParagraphs(risk) {
    if (!risk) return [];
    if (Array.isArray(risk.descriptionParagraphs) && risk.descriptionParagraphs.length) {
        return risk.descriptionParagraphs;
    }
    if (risk.description) {
        const text = String(risk.description).trim();
        if (text.includes("\n\n")) {
            return text.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);
        }
        return text.split(/\n+/).map((p) => p.trim()).filter(Boolean);
    }
    return [];
}

function countRiskLevels(risks) {
    const counts = { Faible: 0, Substantiel: 0, "Modéré": 0, "Élevé": 0 };
    risks.forEach((r) => {
        const level = getLevel(r.impact, r.probability).name;
        counts[level] += 1;
    });
    return counts;
}

function PolicySelect({ label, value, options, onChange, className = "" }) {
    const [open, setOpen] = useState(false);
    const wrapRef = useRef(null);

    const selectedLabel = useMemo(() => {
        return options.find((o) => o.value === value)?.label || "";
    }, [options, value]);

    useEffect(() => {
        if (!open) return;
        const onDown = (e) => {
            if (!wrapRef.current?.contains(e.target)) setOpen(false);
        };
        document.addEventListener("mousedown", onDown);
        return () => document.removeEventListener("mousedown", onDown);
    }, [open]);

    useEffect(() => {
        const onEsc = (e) => {
            if (e.key === "Escape") setOpen(false);
        };
        document.addEventListener("keydown", onEsc);
        return () => document.removeEventListener("keydown", onEsc);
    }, []);

    return (
        <div className={`mr-policy-select ${className}`.trim()} ref={wrapRef}>
            <div className="mr-policy-select-label">{label}</div>
            <button
                type="button"
                className={`mr-policy-select-btn${open ? " mr-policy-select-btn--open" : ""}`}
                onClick={() => setOpen((v) => !v)}
                aria-haspopup="listbox"
                aria-expanded={open}
            >
                <span className="mr-policy-select-text">{selectedLabel || "— Sélectionner —"}</span>
                <ChevronDown size={16} className="mr-policy-select-chevron" style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }} />
            </button>
            {open && (
                <div className="mr-policy-dropdown" role="listbox">
                    {options.map((opt) => {
                        const isSelected = opt.value === value;
                        return (
                            <button
                                type="button"
                                key={opt.value}
                                role="option"
                                aria-selected={isSelected}
                                className={`mr-policy-dropdown-item${isSelected ? " mr-policy-dropdown-item--selected" : ""}`}
                                onClick={() => {
                                    onChange(opt.value);
                                    setOpen(false);
                                }}
                            >
                                {opt.label}
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}

// ─── HELPERS ─────────────────────────────────────────────────────────────────
function getLevel(impact, probability) {
    const score = impact * probability;
    if (score >= 12) return {
        name: "Élevé", score,
        color: "#dc2626", bg: "#fef2f2", border: "#fca5a5",
        light: "rgba(220,38,38,0.15)", pill: "#991b1b",
    };
    if (score >= 8) return {
        name: "Substantiel", score,
        color: "#ea580c", bg: "#fff7ed", border: "#fdba74",
        light: "rgba(234,88,12,0.13)", pill: "#9a3412",
    };
    if (score >= 4) return {
        name: "Modéré", score,
        color: "#ca8a04", bg: "#fefce8", border: "#fde047",
        light: "rgba(202,138,4,0.12)", pill: "#854d0e",
    };
    return {
        name: "Faible", score,
        color: "#16a34a", bg: "#f0fdf4", border: "#86efac",
        light: "rgba(22,163,74,0.10)", pill: "#166534",
    };
}

function exportCSV(risks) {
    const header = ["Titre", "Impact", "Probabilité", "Score", "Niveau"];
    const rows = risks.map(r => {
        const lv = getLevel(r.impact, r.probability);
        return [r.title, LABELS[r.impact], LABELS[r.probability], lv.score, lv.name];
    });
    const csv = [header, ...rows].map(row => row.map(v => `"${v}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = "data:text/csv;charset=utf-8,\uFEFF" + encodeURIComponent(csv);
    a.download = "matrice_risques.csv";
    a.click();
}

// RiskNode is now rendered inline inside Matrix3D for better animation control

function DetailPanel({ risk }) {
    if (!risk) return null;
    const lv = getLevel(risk.impact, risk.probability);
    const definitionParagraphs = getRiskDefinitionParagraphs(risk);
    return (
        <div style={{
            background: "white", borderRadius: 14,
            border: "1px solid #e2e8f0",
            overflow: "hidden",
            boxShadow: "0 8px 40px rgba(6,95,70,0.10), 0 2px 8px rgba(0,0,0,0.08)",
            animation: "slideUp 0.3s ease",
        }}>
            {/* Colored top strip */}
            <div style={{
                background: `linear-gradient(135deg, ${UNIFORM_STAT_COLOR}, ${UNIFORM_STAT_COLOR}dd)`,
                padding: "16px 20px",
                display: "flex", justifyContent: "space-between", alignItems: "flex-start",
            }}>
                <div>
                    <div style={{
                        fontSize: 9, fontWeight: 700, color: "rgba(255,255,255,0.7)",
                        textTransform: "uppercase", letterSpacing: "0.14em", marginBottom: 4,
                        fontFamily: "'DM Sans', sans-serif",
                    }}>
                        Risque sélectionné
                    </div>
                    <div style={{
                        fontSize: 15, fontWeight: 700, color: "white", lineHeight: 1.3,
                        fontFamily: "'DM Sans', sans-serif",
                    }}>
                        {risk.title}
                    </div>
                </div>
            </div>

            <div style={{ padding: "18px 20px" }}>
                {/* Evaluation rows */}
                <div style={{
                    fontSize: 9, fontWeight: 700, color: "#94a3b8",
                    textTransform: "uppercase", letterSpacing: "0.12em", marginBottom: 8,
                    fontFamily: "'DM Sans', sans-serif",
                }}>
                    Évaluation
                </div>
                <div style={{
                    display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8, marginBottom: 16,
                }}>
                    {[
                        ["Impact", LABELS[risk.impact]],
                        ["Probabilité", LABELS[risk.probability]],
                    ].map(([label, value]) => (
                        <div key={label} style={{
                            background: "#f8fafc", borderRadius: 8,
                            padding: "10px 12px",
                            border: "1px solid #f1f5f9",
                        }}>
                            <div style={{
                                fontSize: 9, fontWeight: 700, color: "#94a3b8",
                                textTransform: "uppercase", letterSpacing: "0.08em", marginBottom: 3,
                                fontFamily: "'DM Sans', sans-serif",
                            }}>{label}</div>
                            <div style={{
                                fontSize: 13, fontWeight: 600,
                                color: "#1e293b",
                                fontFamily: "'DM Sans', sans-serif",
                            }}>{value}</div>
                        </div>
                    ))}
                </div>

                {/* Description */}
                <div style={{
                    fontSize: 9, fontWeight: 700, color: "#94a3b8",
                    textTransform: "uppercase", letterSpacing: "0.12em",
                    margin: "16px 0 6px", fontFamily: "'DM Sans', sans-serif",
                }}>
                    Description
                </div>
                {definitionParagraphs.length > 0 ? (
                    <div style={{
                        fontSize: 13,
                        color: "#475569",
                        lineHeight: 1.7,
                        fontFamily: "'DM Sans', sans-serif",
                        fontStyle: "normal",
                    }}>
                        {definitionParagraphs.map((p) => (
                            <p key={p} style={{ margin: "0 0 10px" }}>
                                {p}
                            </p>
                        ))}
                    </div>
                ) : (
                    <p style={{
                        fontSize: 13, color: "#94a3b8", lineHeight: 1.7, margin: 0,
                        fontFamily: "'DM Sans', sans-serif",
                        fontStyle: "italic",
                    }}>
                        Aucune description disponible pour ce risque.
                    </p>
                )}

            </div>
        </div>
    );
}

function RisksSidebar({ risks, selectedId, policyTitle, showLevelCards = true }) {
    const selectedRisk = risks.find(r => r.id === selectedId) || risks[0] || null;

    const counts = useMemo(() => countRiskLevels(risks), [risks]);

    if (!risks.length) {
        return (
            <div style={{
                background: "white",
                borderRadius: 14,
                border: "1px solid #e2e8f0",
                padding: 24,
                color: "#64748b",
                fontSize: 13,
                lineHeight: 1.6,
                textAlign: "center",
            }}>
                {policyTitle
                    ? `Aucun risque renseigné pour « ${policyTitle} ».`
                    : "Sélectionnez une politique publique pour afficher la matrice."}
            </div>
        );
    }

    return (
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
            {/* Detail card (always visible) */}
            <div>
                {selectedRisk && (
                    <DetailPanel risk={selectedRisk} />
                )}
            </div>

            {/* 4 summary cards */}
            {showLevelCards ? (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
                {(["Faible", "Substantiel", "Modéré", "Élevé"]).map((k) => {
                    return (
                        <div key={k} style={{
                            background: "#f8fafc",
                            border: "1px solid #e2e8f0",
                            borderRadius: 16,
                            padding: 24,
                            textAlign: "center",
                            transition: "all 0.2s",
                        }}>
                            <div style={{
                                fontFamily: "'Bricolage Grotesque', sans-serif",
                                fontSize: 32,
                                fontWeight: 800,
                                lineHeight: 1,
                                color: UNIFORM_STAT_COLOR,
                            }}>
                                {counts[k]}
                            </div>
                            <div style={{
                                fontSize: 12,
                                color: "#64748b",
                                marginTop: 6,
                                textTransform: "uppercase",
                                letterSpacing: "0.05em",
                                fontWeight: 600,
                            }}>
                                {k}
                            </div>
                        </div>
                    );
                })}
            </div>
            ) : null}
        </div>
    );
}

function AddForm({ onAdd, onClose }) {
    const [form, setForm] = useState({
        title: "", impact: 2, probability: 2,
        category: "gouvernance", description: "", actions: "",
    });
    const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

    const submit = () => {
        if (!form.title.trim()) return;
        onAdd({
            id: String(Date.now()),
            title: form.title,
            impact: +form.impact,
            probability: +form.probability,
            category: form.category,
            description: form.description || "Aucune description fournie.",
            actions: form.actions
                ? form.actions.split(";").map(s => s.trim()).filter(Boolean)
                : ["À définir"],
        });
        onClose();
    };

    const inp = {
        width: "100%", padding: "10px 13px",
        border: "1px solid #e2e8f0", borderRadius: 8,
        fontSize: 13, fontFamily: "'DM Sans', sans-serif",
        color: "#1e293b", outline: "none", boxSizing: "border-box",
        background: "white", transition: "border-color 0.15s, box-shadow 0.15s",
    };
    const lbl = {
        display: "block", fontSize: 10, fontWeight: 700, color: "#64748b",
        marginBottom: 5, fontFamily: "'DM Sans', sans-serif",
        textTransform: "uppercase", letterSpacing: "0.08em",
    };

    return (
        <div style={{
            background: "white", border: "1px solid #e2e8f0",
            borderRadius: 14, padding: 22, marginBottom: 16,
            boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
            animation: "slideUp 0.25s ease",
        }}>
            <div style={{
                fontSize: 14, fontWeight: 700, color: "#1e293b",
                marginBottom: 16, fontFamily: "'DM Sans', sans-serif",
            }}>
                Nouveau risque
            </div>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
                <div style={{ gridColumn: "1 / -1" }}>
                    <label style={lbl}>Titre du risque *</label>
                    <input style={inp} placeholder="Intitulé du risque…" value={form.title} onChange={e => set("title", e.target.value)} />
                </div>
                <div>
                    <label style={lbl}>Catégorie</label>
                    <select style={inp} value={form.category} onChange={e => set("category", e.target.value)}>
                        {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                </div>
                <div>
                    <label style={lbl}>Description</label>
                    <input style={inp} placeholder="Description courte…" value={form.description} onChange={e => set("description", e.target.value)} />
                </div>
                <div>
                    <label style={lbl}>Impact — <strong style={{ color: "#1e3a5f" }}>{LABELS[form.impact]}</strong></label>
                    <input type="range" min={1} max={4} step={1} value={form.impact}
                        onChange={e => set("impact", e.target.value)}
                        style={{ width: "100%", accentColor: "#1e3a5f", cursor: "pointer" }} />
                </div>
                <div>
                    <label style={lbl}>Probabilité — <strong style={{ color: "#991b1b" }}>{LABELS[form.probability]}</strong></label>
                    <input type="range" min={1} max={4} step={1} value={form.probability}
                        onChange={e => set("probability", e.target.value)}
                        style={{ width: "100%", accentColor: "#991b1b", cursor: "pointer" }} />
                </div>
                <div style={{ gridColumn: "1 / -1" }}>
                    <label style={lbl}>Actions recommandées (séparées par ; )</label>
                    <input style={inp} placeholder="Ex: Surveillance continue ; Plan de contingence"
                        value={form.actions} onChange={e => set("actions", e.target.value)} />
                </div>
            </div>
            <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
                <button onClick={submit} style={{
                    padding: "10px 24px", background: "#1e293b", color: "white",
                    border: "none", borderRadius: 8, fontSize: 13, fontWeight: 600,
                    cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                    transition: "background 0.15s, transform 0.1s",
                }}
                    onMouseEnter={e => e.target.style.background = "#334155"}
                    onMouseLeave={e => e.target.style.background = "#1e293b"}
                >Enregistrer</button>
                <button onClick={onClose} style={{
                    padding: "10px 18px", background: "white", color: "#64748b",
                    border: "1px solid #e2e8f0", borderRadius: 8, fontSize: 13, fontWeight: 600,
                    cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
                    transition: "background 0.15s",
                }}
                    onMouseEnter={e => e.target.style.background = "#f8fafc"}
                    onMouseLeave={e => e.target.style.background = "white"}
                >Annuler</button>
            </div>
        </div>
    );
}

function Matrix3D({ risks, selectedId, onSelect, compact = false }) {
    const [hoveredCell, setHoveredCell] = useState(null);
    const [hoveredRisk, setHoveredRisk] = useState(null);
    const [mounted, setMounted] = useState(false);
    const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

    const layout = compact
        ? {
            perspective: "680px",
            maxWidth: 400,
            padding: "20px 28px 44px",
            maxHeight: 260,
            tiltX: 14,
            tiltY: -2,
            tiltZ: 1,
            mouseTilt: 8,
            mountTransform: "rotateX(28deg) rotateY(-8deg) rotateZ(2deg) scale(0.92)",
            depthSel: 22,
            depthHov: 16,
            depthBase: 8,
            axisLeft: -34,
            axisBottom: -38,
            tickLeft: -18,
            tickBottom: -18,
            axisFontSize: 8,
            tickFontSize: 10,
        }
        : {
            perspective: "900px",
            maxWidth: 650,
            padding: "60px 50px 100px",
            maxHeight: 520,
            tiltX: 20,
            tiltY: -4,
            tiltZ: 4,
            mouseTilt: 15,
            mountTransform: "rotateX(45deg) rotateY(-15deg) rotateZ(5deg) scale(0.8)",
            depthSel: 45,
            depthHov: 35,
            depthBase: 15,
            axisLeft: -45,
            axisBottom: -50,
            tickLeft: -24,
            tickBottom: -24,
            axisFontSize: 10,
            tickFontSize: 11,
        };

    useEffect(() => {
        const t = setTimeout(() => setMounted(true), 50);
        return () => clearTimeout(t);
    }, []);

    const handleMouseMove = useCallback((e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        setMousePos({ x, y });
    }, []);

    const handleMouseLeave = useCallback(() => {
        setMousePos({ x: 0, y: 0 });
    }, []);

    const gridCells = useMemo(() => {
        const cells = [];
        for (let prob = 4; prob >= 1; prob--) {
            for (let impact = 1; impact <= 4; impact++) {
                const cellRisks = risks.filter(r => r.impact === impact && r.probability === prob);
                cells.push({ impact, probability: prob, risks: cellRisks });
            }
        }
        return cells;
    }, [risks]);

    const getCellBg = (impact, probability) => {
        const ix = (impact - 1) / 3;
        const py = (probability - 1) / 3;
        const t = (ix + py) / 2;
        const stops = [
            [23, 75, 142],   // Dark Blue
            [20, 148, 166],  // Teal
            [34, 197, 94],   // Green
            [234, 179, 8],   // Yellow
            [234, 88, 12],   // Orange
            [220, 38, 38],   // Red
        ];
        const seg = t * (stops.length - 1);
        const lo = Math.floor(seg);
        const hi = Math.min(lo + 1, stops.length - 1);
        const f = seg - lo;
        const [r, g, b] = stops[lo].map((v, i) => Math.round(v + (stops[hi][i] - v) * f));
        return `${r}, ${g}, ${b}`;
    };

    return (
        <div
            className={compact ? "risk-matrix-3d risk-matrix-3d--compact" : "risk-matrix-3d"}
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
            style={{
                perspective: layout.perspective,
                perspectiveOrigin: "50% 40%",
                maxWidth: layout.maxWidth,
                margin: "0 auto",
                padding: layout.padding,
            }}
        >
            {/* 3D Tilted Plane */}
            <div style={{
                transform: mounted
                    ? `rotateX(${layout.tiltX - mousePos.y * layout.mouseTilt}deg) rotateY(${layout.tiltY + mousePos.x * (layout.mouseTilt + 3)}deg) rotateZ(${mousePos.x * layout.tiltZ}deg)`
                    : layout.mountTransform,
                transformStyle: "preserve-3d",
                transition: "transform 0.5s cubic-bezier(0.2, 0.8, 0.2, 1)",
                position: "relative",
                width: "100%",
                aspectRatio: "1 / 0.9",
                maxHeight: layout.maxHeight,
            }}>
                {/* Heatmap Gradient Base */}
                <div style={{
                    position: "absolute", inset: 0, borderRadius: 16,
                    background: `linear-gradient(to top right,
                        rgb(23, 75, 142) 0%,
                        rgb(20, 148, 166) 20%,
                        rgb(34, 197, 94) 40%,
                        rgb(234, 179, 8) 60%,
                        rgb(234, 88, 12) 80%,
                        rgb(220, 38, 38) 100%)`,
                    boxShadow: `
                        0 40px 80px -10px rgba(0,0,0,0.15), 
                        0 20px 40px -10px rgba(0,0,0,0.1), 
                        inset 0 1px 1px rgba(255,255,255,0.4),
                        inset 0 -1px 1px rgba(0,0,0,0.05)`,
                    border: "1px solid rgba(255,255,255,0.4)",
                    transform: "translateZ(0px)",
                }} />

                {/* Grid Lines SVG */}
                <svg style={{
                    position: "absolute", inset: 0, width: "100%", height: "100%",
                    pointerEvents: "none", zIndex: 1,
                }}>
                    {[0, 1, 2, 3, 4].map(i => (
                        <line key={`h-${i}`}
                            x1="0%" y1={`${i * 25}%`} x2="100%" y2={`${i * 25}%`}
                            stroke="rgba(255,255,255,0.45)" strokeWidth="0.8"
                        />
                    ))}
                    {[0, 1, 2, 3, 4].map(i => (
                        <line key={`v-${i}`}
                            x1={`${i * 25}%`} y1="0%" x2={`${i * 25}%`} y2="100%"
                            stroke="rgba(255,255,255,0.45)" strokeWidth="0.8"
                        />
                    ))}
                </svg>

                {/* Y-axis label (Probabilité) INSIDE 3D */}
                <div style={{
                    position: "absolute",
                    left: layout.axisLeft, top: "50%",
                    transform: "translate(-50%, -50%) rotate(-90deg)",
                    fontSize: layout.axisFontSize, fontWeight: 700, color: "#64748b",
                    letterSpacing: "0.2em", textTransform: "uppercase",
                    fontFamily: "'DM Sans', sans-serif",
                }}>
                    Probabilité
                </div>

                {/* X-axis label (Impact) INSIDE 3D */}
                <div style={{
                    position: "absolute",
                    bottom: layout.axisBottom, left: "50%",
                    transform: "translateX(-50%)",
                    fontSize: layout.axisFontSize, fontWeight: 700, color: "#64748b",
                    letterSpacing: "0.2em", textTransform: "uppercase",
                    fontFamily: "'DM Sans', sans-serif",
                }}>
                    Impact
                </div>

                {/* Axis tick labels */}
                {[1, 2, 3, 4].map(i => (
                    <div key={`x-${i}`} style={{
                        position: "absolute", bottom: layout.tickBottom,
                        left: `${(i - 1) * 25 + 12.5}%`,
                        transform: "translateX(-50%)",
                        fontSize: layout.tickFontSize, fontWeight: 700, color: "#94a3b8",
                        fontFamily: "'DM Sans', sans-serif",
                    }}>
                        {LABELS_SHORT[i]}
                    </div>
                ))}
                {[4, 3, 2, 1].map((prob, i) => (
                    <div key={`y-${prob}`} style={{
                        position: "absolute", left: layout.tickLeft,
                        top: `${i * 25 + 12.5}%`,
                        transform: "translateY(-50%)",
                        fontSize: layout.tickFontSize, fontWeight: 700, color: "#94a3b8",
                        fontFamily: "'DM Sans', sans-serif",
                    }}>
                        {LABELS_SHORT[prob]}
                    </div>
                ))}

                {/* Cell overlays and Risk Nodes */}
                {gridCells.map(cell => {
                    const isHov = hoveredCell &&
                        hoveredCell.impact === cell.impact &&
                        hoveredCell.probability === cell.probability;
                    const rgb = getCellBg(cell.impact, cell.probability);
                    return (
                        <div
                            key={`cell-${cell.impact}-${cell.probability}`}
                            onMouseEnter={() => setHoveredCell({ impact: cell.impact, probability: cell.probability })}
                            onMouseLeave={() => setHoveredCell(null)}
                            style={{
                                position: "absolute",
                                left: `${(cell.impact - 1) * 25}%`,
                                top: `${(4 - cell.probability) * 25}%`,
                                width: "25%", height: "25%",
                                background: isHov ? "rgba(255, 255, 255, 0.2)" : "transparent",
                                transition: "background 0.3s ease",
                                zIndex: 3,
                                borderRadius: 8,
                                display: "flex",
                                flexDirection: "column",
                                alignItems: "center",
                                justifyContent: "center",
                                gap: cell.risks.length > 5 ? 2 : cell.risks.length > 3 ? 4 : 6,
                                padding: "2px",
                                transformStyle: "preserve-3d", // Allows children to pop out
                                pointerEvents: "none", // Let hover pass through to nodes
                            }}
                        >
                            {cell.risks.map((risk, idx) => {
                                const lv = getLevel(risk.impact, risk.probability);
                                const isSel = selectedId === risk.id;
                                const isNodeHov = hoveredRisk === risk.id;

                                const depth = isSel ? layout.depthSel : isNodeHov ? layout.depthHov : layout.depthBase;
                                const nodeScale = isSel ? 1.04 : isNodeHov ? 1.02 : 1;

                                // Dynamic node sizing based on density
                                const nodePadding = cell.risks.length > 5
                                    ? (compact ? "1px 4px" : "2px 6px")
                                    : cell.risks.length > 3
                                        ? (compact ? "2px 6px" : "3px 8px")
                                        : (compact ? "2px 7px" : "4px 10px");
                                const nodeFontSize = cell.risks.length > 6
                                    ? (compact ? 7 : 8)
                                    : cell.risks.length > 4
                                        ? (compact ? 8 : 9)
                                        : (compact ? 8 : 10);
                                const dotSize = cell.risks.length > 6 ? (compact ? 3 : 4) : (compact ? 4 : 6);

                                return (
                                    <button
                                        key={risk.id}
                                        onClick={(e) => { e.stopPropagation(); onSelect(risk.id); }}
                                        onMouseEnter={() => setHoveredRisk(risk.id)}
                                        onMouseLeave={() => setHoveredRisk(null)}
                                        className={isSel ? "risk-node risk-node--selected matrix-cell" : "risk-node matrix-cell"}
                                        style={{
                                            pointerEvents: "auto",
                                            transform: `translateZ(${depth}px) scale(${nodeScale})`,
                                            zIndex: isSel ? 30 : isNodeHov ? 25 : 10 + idx,
                                            opacity: mounted ? 1 : 0,
                                            transition: `all 0.4s cubic-bezier(0.16, 1, 0.3, 1), opacity 0.5s ease ${idx * 0.05}s`,
                                            background: isSel ? "white" : lv.bg,
                                            border: `1px solid ${isSel ? lv.color : isNodeHov ? lv.color + "aa" : lv.border}`,
                                            borderRadius: 20,
                                            padding: nodePadding,
                                            cursor: "pointer",
                                            boxShadow: isSel
                                                ? `0 8px 24px ${lv.color}55, 0 0 0 3px ${lv.color}15`
                                                : isNodeHov
                                                    ? `0 6px 16px rgba(0,0,0,0.15)`
                                                    : `0 2px 6px rgba(0,0,0,0.08)`,
                                            whiteSpace: "nowrap",
                                            fontSize: nodeFontSize,
                                            maxWidth: "95%",
                                            overflow: "hidden",
                                            textOverflow: "ellipsis",
                                            fontWeight: isSel ? 700 : 600,
                                            color: "#1a1a1a",
                                            fontFamily: "'DM Sans', sans-serif",
                                            display: "flex",
                                            alignItems: "center",
                                            gap: 5,
                                        }}
                                    >
                                        <span style={{
                                            width: dotSize, height: dotSize, borderRadius: "50%",
                                            background: lv.color,
                                            boxShadow: isSel ? `0 0 10px ${lv.color}cc` : `0 0 6px ${lv.color}66`,
                                            flexShrink: 0,
                                        }} />
                                        <span style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{risk.title}</span>
                                    </button>
                                );
                            })}
                        </div>
                    );
                })}
            </div>
        </div>
    );
}

// ─── MAIN COMPONENT ──────────────────────────────────────────────────────────
export default function MatriceRisques3D() {
    const { data: navData, loading: navLoading, error: navError } = useObsRisksNavigation();

    const domainOptions = useMemo(() => navData?.domains || [], [navData]);
    const [selectedDomainId, setSelectedDomainId] = useState("");
    const selectedDomain = useMemo(
        () => domainOptions.find((d) => String(d.id) === String(selectedDomainId)) || null,
        [domainOptions, selectedDomainId],
    );
    const policyOptions = useMemo(() => selectedDomain?.policies || [], [selectedDomain]);

    const [selectedPolicyId, setSelectedPolicyId] = useState("");
    const { matrix, loading: matrixLoading, error: matrixError } = useObsRiskMatrix(
        selectedPolicyId || null,
    );

    const risks = useMemo(() => {
        if (!matrix?.risks?.length) return [];
        return matrix.risks.map((r, index) => {
            const templateKey = r.templateKey || r.id || `risk-${index}`;
            const descriptionParagraphs = Array.isArray(r.descriptionParagraphs)
                ? r.descriptionParagraphs
                : [];
            return {
                id: String(templateKey),
                templateKey: String(templateKey),
                title: r.title,
                impact: r.impact,
                probability: r.probability,
                descriptionParagraphs,
                description: r.description || descriptionParagraphs.join("\n\n"),
            };
        });
    }, [matrix]);

    const [selectedId, setSelectedId] = useState(null);
    const [filterLevel, setFilterLevel] = useState("");
    const [activeTab, setActiveTab] = useState("3d");

    const config = navData?.config || {};
    const pageLoading = navLoading && !navData;
    const showEmptyNav = !navLoading && !navError && domainOptions.length === 0;
    const matrixLoadingState = Boolean(selectedPolicyId) && matrixLoading && !matrix;

    const domainSelectOptions = useMemo(
        () => domainOptions.map((d) => ({ value: String(d.id), label: d.label })),
        [domainOptions],
    );
    const policySelectOptions = useMemo(
        () => policyOptions.map((p) => ({ value: String(p.id), label: p.title })),
        [policyOptions],
    );

    useEffect(() => {
        if (!navData) return;
        const fallbackDomain = navData.defaultDomainId || domainOptions[0]?.id || "";
        setSelectedDomainId((prev) =>
            prev && domainOptions.some((d) => String(d.id) === String(prev))
                ? prev
                : fallbackDomain ? String(fallbackDomain) : "",
        );
    }, [navData, domainOptions]);

    useEffect(() => {
        const first = policyOptions[0]?.id;
        const preferred =
            navData?.defaultPolicyId != null &&
            policyOptions.some((p) => String(p.id) === String(navData.defaultPolicyId))
                ? navData.defaultPolicyId
                : first;
        setSelectedPolicyId((prev) => {
            if (prev && policyOptions.some((p) => String(p.id) === String(prev))) return String(prev);
            return preferred != null && preferred !== "" ? String(preferred) : "";
        });
    }, [policyOptions, navData?.defaultPolicyId]);

    useEffect(() => {
        setSelectedId(null);
        setFilterLevel("");
    }, [selectedPolicyId]);

    useEffect(() => {
        if (!risks.some((r) => r.id === selectedId)) {
            setSelectedId(risks[0]?.id || null);
        }
    }, [risks, selectedId]);

    const selectedRisk = risks.find(r => r.id === selectedId) || null;

    const handleSelect = useCallback((id) => {
        setSelectedId(id);
    }, []);

    const filteredRisks = filterLevel
        ? risks.filter(r => getLevel(r.impact, r.probability).name === filterLevel)
        : risks;

    /** Tableau récapitulatif : toujours les 8 risques standards (contenu RISK_TEXTS). */
    const tableRisks = useMemo(() => {
        const byKey = new Map();
        risks.forEach((r) => {
            byKey.set(String(r.templateKey || r.id), r);
        });
        const rows = STANDARD_RISK_TABLE_ROWS.map((t) => {
            const documented = byKey.get(t.id);
            return {
                id: t.id,
                templateKey: t.id,
                title: documented?.title || t.title,
                impact: documented?.impact,
                probability: documented?.probability,
                description: documented?.description || "",
                descriptionParagraphs: documented?.descriptionParagraphs || [],
            };
        });
        if (!filterLevel) return rows;
        return rows.filter(
            (r) =>
                r.impact &&
                r.probability &&
                getLevel(r.impact, r.probability).name === filterLevel
        );
    }, [risks, filterLevel]);

    const btnBase = {
        border: "1px solid #e2e8f0", borderRadius: 8, padding: "8px 16px",
        fontSize: 12, fontWeight: 600, cursor: "pointer",
        fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s",
    };

    return (
        <div style={{
            minHeight: "100vh",
            background: "linear-gradient(180deg, #f8fafc 0%, #f1f5f9 100%)",
            fontFamily: "'DM Sans', sans-serif",
            padding: "0 0 40px",
        }}>
            <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@700;800&family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,500;8..60,600&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        button:focus-visible { outline: 2px solid #3b82f6; outline-offset: 2px; }
        input:focus, select:focus, textarea:focus { outline: 2px solid #3b82f6; outline-offset: -1px; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: none; } }
        .animate-in { animation: fadeIn 0.3s ease; }
        @keyframes slideUp { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: none; } }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        .float-anim { animation: float 3s ease-in-out infinite; }
        
        /* Matrix Cell Animations */
        .matrix-cell { transition: transform 0.35s cubic-bezier(0.34,1.56,0.64,1), box-shadow 0.3s ease, opacity 0.5s ease; }
        .matrix-cell:hover { z-index: 10; }
        .matrix-cell button:hover { background: rgba(255,255,255,0.95) !important; transform: scale(1.08) !important; }
        
        /* ── HERO SECTION ── */
        .page-hero {
          background: 
            radial-gradient(ellipse 80% 60% at 20% 30%, rgba(0, 163, 129, 0.18) 0%, transparent 55%),
            radial-gradient(ellipse 50% 40% at 85% 75%, rgba(66, 149, 126, 0.12) 0%, transparent 50%),
            linear-gradient(165deg, #041814 0%, #052920 30%, #083529 70%, #0a3d2e 100%);
          padding: 80px 48px 72px;
          position: relative;
          overflow: hidden;
          border-bottom: 1px solid rgba(255,255,255,0.05);
        }
        
        .page-hero-glow {
          position: absolute;
          top: -50%;
          right: -20%;
          width: 600px;
          height: 600px;
          background: radial-gradient(circle, rgba(74, 222, 128, 0.06) 0%, transparent 70%);
          pointer-events: none;
        }
        
        .hero-inner {
          position: relative;
          z-index: 1;
          max-width: 760px;
          margin: 0 auto;
          text-align: center;
          animation: heroFadeIn 0.8s ease-out;
        }
        
        @keyframes heroFadeIn {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }
        
        .hero-title {
          font-family: 'Sora', sans-serif;
          font-size: 48px; 
          font-weight: 800;
          color: #f8fafc; 
          line-height: 1.1; 
          letter-spacing: -0.03em;
          margin: 0 0 20px;
        }
        
        .hero-desc {
          font-size: 17px; 
          color: rgba(248,250,252,0.55);
          line-height: 1.7; 
          max-width: 580px; 
          margin: 0 auto;
          font-weight: 400;
        }

        @media (max-width: 768px) {
          .hero-title { font-size: 36px; }
        }

        .mr-matrix-card-header {
          padding: 20px 24px 18px;
          border-bottom: 1px solid #f1f5f9;
          display: flex;
          flex-direction: column;
          align-items: stretch;
          gap: 16px;
          position: relative;
          z-index: 40;
        }
        .mr-selects-toolbar {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          align-items: flex-end;
          align-self: flex-end;
          margin-left: auto;
        }
        .mr-policy-select {
          position: relative;
          flex-shrink: 0;
        }
        .mr-policy-select--domain {
          width: 180px;
        }
        .mr-policy-select--policy {
          width: min(300px, 28vw);
          min-width: 220px;
        }
        @media (max-width: 768px) {
          .mr-selects-toolbar {
            align-self: stretch;
            margin-left: 0;
            width: 100%;
          }
          .mr-policy-select--domain,
          .mr-policy-select--policy {
            flex: 1 1 160px;
            width: auto !important;
            min-width: 0;
          }
        }
        .mr-policy-select-label {
          font-size: 10px;
          font-weight: 800;
          color: #64748b;
          text-transform: uppercase;
          letter-spacing: 0.1em;
          margin-bottom: 6px;
        }
        .mr-policy-select-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 10px 12px;
          cursor: pointer;
          text-align: left;
          transition: border-color 0.15s ease, box-shadow 0.15s ease;
        }
        .mr-policy-select-btn--open {
          border-color: #86efac;
          box-shadow: 0 0 0 3px rgba(34,197,94,0.12);
        }
        .mr-policy-select-text {
          font-size: 13px;
          font-weight: 650;
          color: #0f172a;
          overflow: hidden;
          white-space: nowrap;
          text-overflow: ellipsis;
        }
        .mr-policy-select-chevron {
          color: #64748b;
          flex-shrink: 0;
          transition: transform 0.15s ease;
        }
        .mr-policy-dropdown {
          position: absolute;
          top: calc(100% + 8px);
          left: 0;
          right: 0;
          z-index: 200;
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          box-shadow: 0 18px 50px rgba(15,23,42,0.14);
          max-height: 320px;
          overflow-y: auto;
          padding: 6px;
        }
        .mr-policy-dropdown-item {
          width: 100%;
          padding: 10px 12px;
          border: none;
          background: transparent;
          border-radius: 10px;
          cursor: pointer;
          text-align: left;
          font-size: 13px;
          font-weight: 650;
          color: #0f172a;
          line-height: 1.35;
        }
        .mr-policy-dropdown-item--selected {
          background: #ecfdf5;
          color: #065f46;
        }
      `}</style>

            {/* ── HERO SECTION ── */}
            <div className="page-hero">
                <div className="page-hero-glow" aria-hidden />
                <div className="hero-inner">
                    <h1 className="hero-title">
                        {config.heroTitle || "Matrice d'analyse des risques"}
                    </h1>
                    <p className="hero-desc">
                        {config.heroDescription || (
                            <>
                                Évaluation et priorisation des {risks.length} risques stratégiques identifiés —
                                visualisation par niveau de criticité pour orienter les décisions de gouvernance.
                            </>
                        )}
                    </p>
                </div>
            </div>

            <div style={{ maxWidth: 1280, margin: "0 auto", padding: "32px 32px 0" }}>
                {pageLoading && (
                    <p style={{ color: "#64748b", marginBottom: 16 }}>Chargement des domaines et politiques…</p>
                )}
                {navError && (
                    <p style={{ color: "#b91c1c", marginBottom: 16 }}>
                        Impossible de charger la navigation des matrices de risques.
                    </p>
                )}
                {showEmptyNav && (
                    <p style={{ color: "#64748b", marginBottom: 16 }}>
                        Aucune matrice de risques publiée pour le moment.
                    </p>
                )}

                {/* ── TABS ── */}
                <div style={{
                    display: "flex", gap: 3, marginBottom: 16,
                    background: "white", borderRadius: 10, padding: 4,
                    border: "1px solid #e2e8f0", width: "fit-content",
                    boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
                }}>
                    {[
                        { id: "3d", label: "Vue" },
                        { id: "table", label: "Tableau récapitulatif" },
                    ].map(t => (
                        <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
                            ...btnBase,
                            background: activeTab === t.id ? "#1e293b" : "transparent",
                            color: activeTab === t.id ? "white" : "#64748b",
                            border: "none", borderRadius: 8,
                            padding: "8px 20px",
                        }}>{t.label}</button>
                    ))}
                </div>

                {/* ── 3D MATRIX TAB ── */}
                {activeTab === "3d" && (
                    <div style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 360px",
                        gap: 18, alignItems: "start",
                    }}>
                        {/* 3D Matrix card */}
                        <div style={{
                            background: "white", borderRadius: 16,
                            border: "1px solid #e2e8f0", overflow: "visible",
                            boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                        }}>
                            {/* Card header */}
                            <div className="mr-matrix-card-header">
                                <div className="mr-selects-toolbar">
                                    <PolicySelect
                                        className="mr-policy-select--domain"
                                        label="Domaine d'action"
                                        value={selectedDomainId}
                                        options={domainSelectOptions}
                                        onChange={setSelectedDomainId}
                                    />
                                    <PolicySelect
                                        className="mr-policy-select--policy"
                                        label="Politique publique"
                                        value={selectedPolicyId}
                                        options={policySelectOptions}
                                        onChange={setSelectedPolicyId}
                                    />
                                </div>
                            </div>

                            <div style={{ padding: "20px 24px 28px" }}>
                                {matrixError && (
                                    <p style={{ textAlign: "center", color: "#b91c1c", marginBottom: 16 }}>
                                        Impossible de charger la matrice pour cette politique.
                                    </p>
                                )}
                                {matrixLoadingState && (
                                    <p style={{ textAlign: "center", color: "#64748b", marginBottom: 16 }}>
                                        Chargement de la matrice…
                                    </p>
                                )}
                                {!matrixLoadingState && selectedPolicyId && !matrixError && risks.length === 0 && (
                                    <p style={{ textAlign: "center", color: "#64748b", marginBottom: 16 }}>
                                        Aucun risque renseigné pour cette politique publique.
                                    </p>
                                )}
                                {risks.length > 0 && (
                                    <Matrix3D
                                        risks={filteredRisks}
                                        selectedId={selectedId}
                                        onSelect={handleSelect}
                                    />
                                )}
                            </div>
                        </div>

                        {/* Right sidebar (default visible) */}
                        <div className="animate-in">
                            <RisksSidebar
                                risks={risks}
                                selectedId={selectedId}
                                policyTitle={matrix?.policyTitle}
                            />
                        </div>
                    </div>
                )}

                {/* ── TABLE TAB ── */}
                {activeTab === "table" && (
                    <div style={{
                        background: "white", borderRadius: 16,
                        border: "1px solid #e2e8f0", overflow: "hidden",
                        boxShadow: "0 4px 24px rgba(0,0,0,0.06)",
                    }}>
                        {/* Table header */}
                        <div style={{
                            padding: "14px 20px", borderBottom: "1px solid #f1f5f9",
                            display: "flex", justifyContent: "space-between", alignItems: "center",
                            background: "#fafbfc", flexWrap: "wrap", gap: 12,
                        }}>
                            <div style={{
                                fontSize: 13, fontWeight: 800, color: "#1e293b",
                                textTransform: "uppercase", letterSpacing: "0.08em",
                                fontFamily: "'Sora', sans-serif"
                            }}>
                                LISTE DES RISQUES IDENTIFIÉS ({tableRisks.length})
                            </div>
                        </div>

                        <div style={{ overflowX: "auto" }}>
                            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: 780 }}>
                                <thead>
                                    <tr style={{ background: "#ffffff" }}>
                                        {["Risque", "Faible (F)", "Modéré (M)", "Substantiel (S)", "Élevé (E)"].map(h => (
                                            <th key={h} style={{
                                                padding: "12px 16px",
                                                textAlign: h === "Risque" ? "left" : "center",
                                                fontSize: 11,
                                                fontWeight: 800,
                                                color: "#0f172a",
                                                borderBottom: "1px solid #e2e8f0",
                                                borderRight: h === "Élevé (E)" ? "none" : "1px solid #e2e8f0",
                                                whiteSpace: "nowrap",
                                            }}>{h}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {tableRisks.map((r, i) => {
                                        const isSel = selectedId === r.id;
                                        const cellBullets = (level) => {
                                            const items = RISK_TEXTS?.[r.id]?.[level] || [];
                                            return (
                                                <ul style={{
                                                    margin: 0,
                                                    paddingLeft: 16,
                                                    textAlign: "left",
                                                    color: "#334155",
                                                    fontSize: 12.5,
                                                    lineHeight: 1.55,
                                                    fontFamily: "'DM Sans', sans-serif",
                                                }}>
                                                    {items.map((t) => <li key={t}>{t}</li>)}
                                                </ul>
                                            );
                                        };
                                        return (
                                            <tr
                                                key={r.id}
                                                onClick={() => handleSelect(r.id)}
                                                style={{
                                                    background: isSel ? "#f8fafc" : "white",
                                                    cursor: "pointer", transition: "background 0.2s",
                                                    borderBottom: "1px solid #e2e8f0",
                                                }}
                                                onMouseEnter={e => { if (!isSel) e.currentTarget.style.background = "#f8fafc"; }}
                                                onMouseLeave={e => { if (!isSel) e.currentTarget.style.background = "white"; }}
                                            >
                                                <td style={{
                                                    padding: "14px 16px", fontSize: 13, fontWeight: 800,
                                                    color: "#1e293b", fontFamily: "'Sora', sans-serif",
                                                    borderRight: "1px solid #e2e8f0",
                                                    verticalAlign: "top",
                                                }}>{r.title}</td>
                                                <td style={{ padding: "12px 16px", borderRight: "1px solid #e2e8f0", verticalAlign: "top" }}>
                                                    {cellBullets("Faible")}
                                                </td>
                                                <td style={{ padding: "12px 16px", borderRight: "1px solid #e2e8f0", verticalAlign: "top" }}>
                                                    {cellBullets("Modéré")}
                                                </td>
                                                <td style={{ padding: "12px 16px", borderRight: "1px solid #e2e8f0", verticalAlign: "top" }}>
                                                    {cellBullets("Substantiel")}
                                                </td>
                                                <td style={{ padding: "12px 16px", verticalAlign: "top" }}>
                                                    {cellBullets("Élevé")}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                    </div>
                )}


            </div>
        </div>
    );
}

export { Matrix3D, RisksSidebar, getLevel, LABELS, RISK_TEXTS };