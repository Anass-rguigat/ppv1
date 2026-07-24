"""Catalogue portail public (observatoire) — indépendant du CNCpp."""

from datetime import datetime, timezone

from app.extensions import db


def _utcnow():
    return datetime.now(timezone.utc)


class ObsReferenceYear(db.Model):
    __tablename__ = "obs_reference_years"

    id = db.Column(db.Integer, primary_key=True)
    year = db.Column(db.Integer, unique=True, nullable=False, index=True)
    is_default = db.Column(db.Boolean, default=False, nullable=False)


class ObsRegion(db.Model):
    __tablename__ = "obs_regions"

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(64), unique=True, nullable=False, index=True)
    map_key = db.Column(db.String(32), unique=True, nullable=False, index=True)
    label = db.Column(db.String(255), nullable=False)
    chef_lieu = db.Column(db.String(128), nullable=True)
    population_label = db.Column(db.String(32), nullable=True)
    rank_national = db.Column(db.Integer, nullable=True)
    ids_score = db.Column(db.Integer, nullable=True)
    kpi_pib = db.Column(db.String(32), nullable=True)
    kpi_chomage = db.Column(db.String(32), nullable=True)
    kpi_scol = db.Column(db.String(32), nullable=True)
    kpi_amo = db.Column(db.String(32), nullable=True)
    sort_order = db.Column(db.Integer, default=0, nullable=False)


class ObsDomain(db.Model):
    __tablename__ = "obs_domains"

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(64), unique=True, nullable=False, index=True)
    label = db.Column(db.String(255), nullable=False)
    icon_key = db.Column(db.String(64), nullable=False, default="folder")
    intro_short = db.Column(db.Text, nullable=True)
    # Département propriétaire — obligatoire
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=False, index=True
    )
    created_at = db.Column(db.DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    department = db.relationship("Department", foreign_keys=[department_id], lazy="joined")
    policies = db.relationship(
        "ObsPolicy",
        back_populates="domain",
        foreign_keys="ObsPolicy.domain_id",
        lazy="dynamic",
    )
    cartography_nodes = db.relationship(
        "ObsCartographyNode",
        back_populates="obs_domain",
        cascade="all, delete-orphan",
        foreign_keys="ObsCartographyNode.obs_domain_id",
    )


class ObsMinistry(db.Model):
    __tablename__ = "obs_ministries"

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(64), unique=True, nullable=False, index=True)
    abbr = db.Column(db.String(16), nullable=False)
    label = db.Column(db.String(255), nullable=False)
    icon_key = db.Column(db.String(64), nullable=False, default="account_balance")
    created_at = db.Column(db.DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    policies = db.relationship(
        "ObsPolicy",
        back_populates="ministry",
        foreign_keys="ObsPolicy.ministry_id",
        lazy="dynamic",
    )


# Statuts workflow indicateur politique publique (fiche portail)
OBS_INDICATOR_STATUS_DRAFT = "draft"
OBS_INDICATOR_STATUS_IN_REVIEW = "in_review"
OBS_INDICATOR_STATUS_REJECTED = "rejected"
OBS_INDICATOR_STATUS_VALIDATED = "validated"
OBS_INDICATOR_STATUS_PUBLISHED = "published"
OBS_INDICATOR_STATUSES = (
    OBS_INDICATOR_STATUS_DRAFT,
    OBS_INDICATOR_STATUS_IN_REVIEW,
    OBS_INDICATOR_STATUS_REJECTED,
    OBS_INDICATOR_STATUS_VALIDATED,
    OBS_INDICATOR_STATUS_PUBLISHED,
)


class ObsPolicy(db.Model):
    """Indicateur politique publique (ex-fiche) — catalogue portail + workflow IMS."""

    __tablename__ = "obs_policies"
    __table_args__ = (
        db.CheckConstraint(
            "domain_id IS NOT NULL OR ministry_id IS NOT NULL",
            name="ck_obs_policy_parent",
        ),
    )

    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(128), unique=True, nullable=False, index=True)
    title = db.Column(db.String(512), nullable=False)
    domain_id = db.Column(db.Integer, db.ForeignKey("obs_domains.id"), nullable=True, index=True)
    ministry_id = db.Column(db.Integer, db.ForeignKey("obs_ministries.id"), nullable=True, index=True)
    sort_order_domain = db.Column(db.Integer, default=0, nullable=False)
    sort_order_ministry = db.Column(db.Integer, default=0, nullable=False)
    display_profile = db.Column(db.String(32), default="observatoire", nullable=False)
    policy_context_plain = db.Column(db.Text, nullable=True)
    strategic_horizon = db.Column(db.String(32), nullable=True)
    # Workflow indicateur (créateur → validateur → admin publication)
    created_by_user_id = db.Column(
        db.Integer, db.ForeignKey("users.id"), nullable=True, index=True
    )
    department_id = db.Column(
        db.Integer, db.ForeignKey("departments.id"), nullable=True, index=True
    )
    politique_publique_id = db.Column(
        db.Integer, db.ForeignKey("politiques_publiques.id"), nullable=True, index=True
    )
    workflow_status = db.Column(
        db.String(32),
        nullable=False,
        default=OBS_INDICATOR_STATUS_PUBLISHED,
        server_default=OBS_INDICATOR_STATUS_PUBLISHED,
        index=True,
    )
    rejection_reason = db.Column(db.Text, nullable=True)
    published_at = db.Column(db.DateTime(timezone=True), nullable=True)
    published_by_user_id = db.Column(
        db.Integer, db.ForeignKey("users.id"), nullable=True, index=True
    )
    created_at = db.Column(db.DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    domain = db.relationship("ObsDomain", back_populates="policies", foreign_keys=[domain_id])
    ministry = db.relationship("ObsMinistry", back_populates="policies", foreign_keys=[ministry_id])
    created_by = db.relationship("User", foreign_keys=[created_by_user_id])
    department = db.relationship("Department", foreign_keys=[department_id])
    politique_publique = db.relationship("PolitiquePublique", foreign_keys=[politique_publique_id])
    published_by = db.relationship("User", foreign_keys=[published_by_user_id])
    indicator_profile = db.relationship(
        "ObsPolicyIndicatorProfile",
        back_populates="policy",
        uselist=False,
        cascade="all, delete-orphan",
    )
    kpis = db.relationship(
        "ObsPolicyKpi",
        back_populates="policy",
        cascade="all, delete-orphan",
        order_by="ObsPolicyKpi.sort_order",
    )
    rich_texts = db.relationship(
        "ObsPolicyRichText",
        back_populates="policy",
        cascade="all, delete-orphan",
    )
    analysis_tiles = db.relationship(
        "ObsPolicyAnalysisTile",
        back_populates="policy",
        cascade="all, delete-orphan",
        order_by="ObsPolicyAnalysisTile.sort_order",
    )
    documents = db.relationship(
        "ObsPolicyDocument",
        back_populates="policy",
        cascade="all, delete-orphan",
        order_by="ObsPolicyDocument.id",
    )
    charts = db.relationship(
        "ObsPolicyChart",
        back_populates="policy",
        cascade="all, delete-orphan",
    )
    regional_values = db.relationship(
        "ObsPolicyRegionalValue",
        back_populates="policy",
        cascade="all, delete-orphan",
    )
    region_links = db.relationship(
        "ObsPolicyRegionLink",
        back_populates="policy",
        cascade="all, delete-orphan",
        order_by="ObsPolicyRegionLink.sort_order",
    )
    region_snapshots = db.relationship(
        "ObsPolicyRegionSnapshot",
        back_populates="policy",
        cascade="all, delete-orphan",
    )
    indicators = db.relationship(
        "ObsPolicyIndicator",
        back_populates="policy",
        cascade="all, delete-orphan",
        order_by="ObsPolicyIndicator.sort_order",
    )
    domain_links = db.relationship(
        "ObsPolicyDomainLink",
        back_populates="policy",
        cascade="all, delete-orphan",
        order_by="ObsPolicyDomainLink.sort_order",
    )
    ministry_links = db.relationship(
        "ObsPolicyMinistryLink",
        back_populates="policy",
        cascade="all, delete-orphan",
        order_by="ObsPolicyMinistryLink.sort_order",
    )
    interdependence_entries = db.relationship(
        "ObsPolicyInterdependenceEntry",
        back_populates="policy",
        cascade="all, delete-orphan",
        order_by="ObsPolicyInterdependenceEntry.sort_order",
    )
    stakeholder_entries = db.relationship(
        "ObsPolicyStakeholderEntry",
        back_populates="policy",
        cascade="all, delete-orphan",
        order_by="ObsPolicyStakeholderEntry.sort_order",
    )
    risk_entries = db.relationship(
        "ObsPolicyRiskEntry",
        back_populates="policy",
        cascade="all, delete-orphan",
        order_by="ObsPolicyRiskEntry.sort_order",
    )

class ObsPolicyDomainLink(db.Model):
    """Rattachement fiche politique ↔ domaine(s) d'action (N-N)."""

    __tablename__ = "obs_policy_domain_links"

    policy_id = db.Column(
        db.Integer,
        db.ForeignKey("obs_policies.id", ondelete="CASCADE"),
        primary_key=True,
    )
    domain_id = db.Column(
        db.Integer,
        db.ForeignKey("obs_domains.id", ondelete="CASCADE"),
        primary_key=True,
    )
    sort_order = db.Column(db.Integer, default=0, nullable=False)

    policy = db.relationship("ObsPolicy", back_populates="domain_links")
    domain = db.relationship("ObsDomain")


class ObsPolicyMinistryLink(db.Model):
    """Rattachement fiche politique ↔ ministère(s) porteur(s) (N-N)."""

    __tablename__ = "obs_policy_ministry_links"

    policy_id = db.Column(
        db.Integer,
        db.ForeignKey("obs_policies.id", ondelete="CASCADE"),
        primary_key=True,
    )
    ministry_id = db.Column(
        db.Integer,
        db.ForeignKey("obs_ministries.id", ondelete="CASCADE"),
        primary_key=True,
    )
    sort_order = db.Column(db.Integer, default=0, nullable=False)

    policy = db.relationship("ObsPolicy", back_populates="ministry_links")
    ministry = db.relationship("ObsMinistry")


class ObsPolicyIndicatorProfile(db.Model):
    __tablename__ = "obs_policy_indicator_profiles"

    id = db.Column(db.Integer, primary_key=True)
    policy_id = db.Column(
        db.Integer,
        db.ForeignKey("obs_policies.id", ondelete="CASCADE"),
        unique=True,
        nullable=False,
    )
    label = db.Column(db.String(512), nullable=True)
    icon_key = db.Column(db.String(64), nullable=True)
    description = db.Column(db.Text, nullable=True)
    domain_label_override = db.Column(db.String(255), nullable=True)
    badge_status = db.Column(db.String(64), nullable=True)
    badge_source = db.Column(db.String(255), nullable=True)
    default_reference_year_id = db.Column(
        db.Integer, db.ForeignKey("obs_reference_years.id"), nullable=True
    )

    policy = db.relationship("ObsPolicy", back_populates="indicator_profile")
    default_reference_year = db.relationship("ObsReferenceYear")


class ObsPolicyKpi(db.Model):
    __tablename__ = "obs_policy_kpis"

    id = db.Column(db.Integer, primary_key=True)
    policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    scope = db.Column(db.String(16), default="national", nullable=False, index=True)
    region_id = db.Column(db.Integer, db.ForeignKey("obs_regions.id"), nullable=True, index=True)
    slot = db.Column(db.Integer, nullable=True)
    label = db.Column(db.String(255), nullable=True)
    value_display = db.Column(db.String(128), nullable=True)
    subtitle = db.Column(db.String(255), nullable=True)
    gap_label = db.Column(db.String(64), nullable=True)
    trend = db.Column(db.String(16), nullable=True)
    icon_key = db.Column(db.String(64), nullable=True)
    is_year_variable = db.Column(db.Boolean, default=False, nullable=False, server_default="0")
    sort_order = db.Column(db.Integer, default=0, nullable=False)

    policy = db.relationship("ObsPolicy", back_populates="kpis")
    region = db.relationship("ObsRegion")
    year_values = db.relationship(
        "ObsPolicyKpiYearValue",
        back_populates="kpi",
        cascade="all, delete-orphan",
        order_by="ObsPolicyKpiYearValue.reference_year_id",
    )


class ObsPolicyKpiYearValue(db.Model):
    """Valeur d'un KPI pour une année de référence donnée."""

    __tablename__ = "obs_policy_kpi_year_values"
    __table_args__ = (
        db.UniqueConstraint("kpi_id", "reference_year_id", name="uq_obs_policy_kpi_year"),
    )

    id = db.Column(db.Integer, primary_key=True)
    kpi_id = db.Column(
        db.Integer,
        db.ForeignKey("obs_policy_kpis.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    reference_year_id = db.Column(
        db.Integer,
        db.ForeignKey("obs_reference_years.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    value_display = db.Column(db.String(128), nullable=True)
    subtitle = db.Column(db.String(255), nullable=True)

    kpi = db.relationship("ObsPolicyKpi", back_populates="year_values")
    reference_year = db.relationship("ObsReferenceYear")


class ObsPolicyIndicator(db.Model):
    """Indicateur national ou régional (graphique configurable)."""

    __tablename__ = "obs_policy_indicators"

    id = db.Column(db.Integer, primary_key=True)
    policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    scope = db.Column(db.String(16), nullable=False, index=True)
    region_id = db.Column(db.Integer, db.ForeignKey("obs_regions.id"), nullable=True, index=True)
    reference_year_id = db.Column(
        db.Integer, db.ForeignKey("obs_reference_years.id"), nullable=True, index=True
    )
    chart_type = db.Column(db.String(32), default="line", nullable=False)
    title = db.Column(db.String(255), nullable=True)
    description = db.Column(db.Text, nullable=True)
    x_unit = db.Column(db.String(128), nullable=True)
    y_unit = db.Column(db.String(128), nullable=True)
    color_hex = db.Column(db.String(7), default="#006C52", nullable=False)
    sort_order = db.Column(db.Integer, default=0, nullable=False)

    policy = db.relationship("ObsPolicy", back_populates="indicators")
    region = db.relationship("ObsRegion")
    reference_year = db.relationship("ObsReferenceYear")
    points = db.relationship(
        "ObsPolicyIndicatorPoint",
        back_populates="indicator",
        cascade="all, delete-orphan",
        order_by="ObsPolicyIndicatorPoint.sort_order",
    )


class ObsPolicyIndicatorPoint(db.Model):
    __tablename__ = "obs_policy_indicator_points"

    id = db.Column(db.Integer, primary_key=True)
    indicator_id = db.Column(
        db.Integer,
        db.ForeignKey("obs_policy_indicators.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    label = db.Column(db.String(128), nullable=False)
    value_numeric = db.Column(db.Numeric(12, 4), nullable=False)
    sort_order = db.Column(db.Integer, default=0, nullable=False)

    indicator = db.relationship("ObsPolicyIndicator", back_populates="points")


class ObsPolicyRichText(db.Model):
    __tablename__ = "obs_policy_rich_texts"

    id = db.Column(db.Integer, primary_key=True)
    policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    section = db.Column(db.String(32), nullable=False)
    body_html = db.Column(db.Text, nullable=True)
    updated_at = db.Column(db.DateTime(timezone=True), default=_utcnow, onupdate=_utcnow)

    policy = db.relationship("ObsPolicy", back_populates="rich_texts")

    __table_args__ = (db.UniqueConstraint("policy_id", "section", name="uq_obs_policy_rich_section"),)


class ObsPolicyAnalysisTile(db.Model):
    __tablename__ = "obs_policy_analysis_tiles"

    id = db.Column(db.Integer, primary_key=True)
    policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    label = db.Column(db.String(255), nullable=True)
    value_display = db.Column(db.String(128), nullable=True)
    subtitle = db.Column(db.String(255), nullable=True)
    sort_order = db.Column(db.Integer, default=0, nullable=False)

    policy = db.relationship("ObsPolicy", back_populates="analysis_tiles")


class ObsPolicyDocument(db.Model):
    """Document affiché sous l'indicateur régional : PDF stocké ou lien externe."""

    __tablename__ = "obs_policy_documents"

    id = db.Column(db.Integer, primary_key=True)
    policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    source_type = db.Column(db.String(16), nullable=False, default="link", index=True)
    title = db.Column(db.String(255), nullable=False)
    subtitle = db.Column(db.String(512), nullable=True)
    url = db.Column(db.String(1024), nullable=True)
    file_path = db.Column(db.String(512), nullable=True)
    file_name = db.Column(db.String(255), nullable=True)
    type_label = db.Column(db.String(64), nullable=True)
    icon_key = db.Column(db.String(64), nullable=False, default="description")

    policy = db.relationship("ObsPolicy", back_populates="documents")


class ObsPolicyChart(db.Model):
    __tablename__ = "obs_policy_charts"

    id = db.Column(db.Integer, primary_key=True)
    policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    chart_role = db.Column(db.String(32), nullable=False)
    title = db.Column(db.String(255), nullable=True)
    subtitle = db.Column(db.String(255), nullable=True)
    badge_label = db.Column(db.String(64), nullable=True)
    x_axis_label = db.Column(db.String(128), nullable=True)
    y_axis_label = db.Column(db.String(128), nullable=True)
    color_hex = db.Column(db.String(7), default="#006C52", nullable=False)
    chart_type = db.Column(db.String(16), default="line", nullable=False)

    policy = db.relationship("ObsPolicy", back_populates="charts")
    points = db.relationship(
        "ObsPolicyChartPoint",
        back_populates="chart",
        cascade="all, delete-orphan",
        order_by="ObsPolicyChartPoint.sort_order",
    )

    __table_args__ = (db.UniqueConstraint("policy_id", "chart_role", name="uq_obs_policy_chart_role"),)


class ObsPolicyChartPoint(db.Model):
    __tablename__ = "obs_policy_chart_points"

    id = db.Column(db.Integer, primary_key=True)
    chart_id = db.Column(
        db.Integer, db.ForeignKey("obs_policy_charts.id", ondelete="CASCADE"), nullable=False, index=True
    )
    label = db.Column(db.String(64), nullable=False)
    value_numeric = db.Column(db.Numeric(12, 4), nullable=False)
    sort_order = db.Column(db.Integer, default=0, nullable=False)

    chart = db.relationship("ObsPolicyChart", back_populates="points")


class ObsPolicyRegionalValue(db.Model):
    __tablename__ = "obs_policy_regional_values"

    id = db.Column(db.Integer, primary_key=True)
    policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    region_id = db.Column(db.Integer, db.ForeignKey("obs_regions.id"), nullable=False, index=True)
    reference_year_id = db.Column(
        db.Integer, db.ForeignKey("obs_reference_years.id"), nullable=False, index=True
    )
    value_display = db.Column(db.String(128), nullable=True)
    rank_override = db.Column(db.Integer, nullable=True)

    policy = db.relationship("ObsPolicy", back_populates="regional_values")
    region = db.relationship("ObsRegion")
    reference_year = db.relationship("ObsReferenceYear")

    __table_args__ = (
        db.UniqueConstraint(
            "policy_id", "region_id", "reference_year_id", name="uq_obs_policy_region_year"
        ),
    )


class ObsPolicyRegionLink(db.Model):
    """Régions activées sur la carte pour une fiche politique."""

    __tablename__ = "obs_policy_region_links"

    id = db.Column(db.Integer, primary_key=True)
    policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    region_id = db.Column(db.Integer, db.ForeignKey("obs_regions.id"), nullable=False, index=True)
    sort_order = db.Column(db.Integer, default=0, nullable=False)

    policy = db.relationship("ObsPolicy", back_populates="region_links")
    region = db.relationship("ObsRegion")

    __table_args__ = (db.UniqueConstraint("policy_id", "region_id", name="uq_obs_policy_region_link"),)


class ObsPolicyRegionSnapshot(db.Model):
    """Indicateur régional par politique, région et année de référence."""

    __tablename__ = "obs_policy_region_snapshots"

    id = db.Column(db.Integer, primary_key=True)
    policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    region_id = db.Column(db.Integer, db.ForeignKey("obs_regions.id"), nullable=False, index=True)
    reference_year_id = db.Column(
        db.Integer, db.ForeignKey("obs_reference_years.id"), nullable=False, index=True
    )
    indicator_label = db.Column(db.String(512), nullable=True)
    indicator_icon = db.Column(db.String(64), nullable=True)
    indicator_description = db.Column(db.Text, nullable=True)
    domain_label = db.Column(db.String(255), nullable=True)
    value_display = db.Column(db.String(128), nullable=True)
    delta_label = db.Column(db.String(128), nullable=True)
    context_html = db.Column(db.Text, nullable=True)
    kpi_pib = db.Column(db.String(128), nullable=True)
    kpi_pib_sub = db.Column(db.String(255), nullable=True)
    kpi_chomage = db.Column(db.String(128), nullable=True)
    kpi_chomage_sub = db.Column(db.String(255), nullable=True)
    kpi_scol = db.Column(db.String(128), nullable=True)
    kpi_scol_sub = db.Column(db.String(255), nullable=True)
    kpi_amo = db.Column(db.String(128), nullable=True)
    kpi_amo_sub = db.Column(db.String(255), nullable=True)
    ids_score = db.Column(db.Integer, nullable=True)

    policy = db.relationship("ObsPolicy", back_populates="region_snapshots")
    region = db.relationship("ObsRegion")
    reference_year = db.relationship("ObsReferenceYear")
    charts = db.relationship(
        "ObsPolicyRegionChart",
        back_populates="snapshot",
        cascade="all, delete-orphan",
    )

    __table_args__ = (
        db.UniqueConstraint(
            "policy_id", "region_id", "reference_year_id", name="uq_obs_policy_region_snapshot"
        ),
    )


class ObsPolicyRegionChart(db.Model):
    __tablename__ = "obs_policy_region_charts"

    id = db.Column(db.Integer, primary_key=True)
    snapshot_id = db.Column(
        db.Integer,
        db.ForeignKey("obs_policy_region_snapshots.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    chart_role = db.Column(db.String(32), nullable=False)
    title = db.Column(db.String(255), nullable=True)
    subtitle = db.Column(db.String(255), nullable=True)
    legend_label = db.Column(db.String(512), nullable=True)
    x_axis_label = db.Column(db.String(128), nullable=True)
    y_axis_label = db.Column(db.String(128), nullable=True)

    snapshot = db.relationship("ObsPolicyRegionSnapshot", back_populates="charts")
    points = db.relationship(
        "ObsPolicyRegionChartPoint",
        back_populates="chart",
        cascade="all, delete-orphan",
        order_by="ObsPolicyRegionChartPoint.sort_order",
    )

    __table_args__ = (
        db.UniqueConstraint("snapshot_id", "chart_role", name="uq_obs_policy_region_chart_role"),
    )


class ObsPolicyRegionChartPoint(db.Model):
    __tablename__ = "obs_policy_region_chart_points"

    id = db.Column(db.Integer, primary_key=True)
    chart_id = db.Column(
        db.Integer,
        db.ForeignKey("obs_policy_region_charts.id", ondelete="CASCADE"),
        nullable=False,
        index=True,
    )
    label = db.Column(db.String(64), nullable=False)
    value_numeric = db.Column(db.Numeric(12, 4), nullable=False)
    sort_order = db.Column(db.Integer, default=0, nullable=False)

    chart = db.relationship("ObsPolicyRegionChart", back_populates="points")


class ObsCartographyNode(db.Model):
    """Arbre cartographie rattaché à un domaine d'action (obs_domains)."""

    __tablename__ = "obs_cartography_nodes"

    id = db.Column(db.Integer, primary_key=True)
    obs_domain_id = db.Column(
        db.Integer, db.ForeignKey("obs_domains.id", ondelete="CASCADE"), nullable=False, index=True
    )
    parent_id = db.Column(
        db.Integer, db.ForeignKey("obs_cartography_nodes.id", ondelete="CASCADE"), nullable=True, index=True
    )
    label = db.Column(db.String(512), nullable=False)
    description = db.Column(db.Text, nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    obs_domain = db.relationship("ObsDomain", back_populates="cartography_nodes", foreign_keys=[obs_domain_id])
    parent = db.relationship("ObsCartographyNode", remote_side=[id], backref="children")


class ObsPolicyInterdependenceEntry(db.Model):
    """Ligne de matrice d'interdépendances pour une fiche politique de référence."""

    __tablename__ = "obs_policy_interdependence_entries"

    id = db.Column(db.Integer, primary_key=True)
    obs_policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    label = db.Column(db.String(512), nullable=False)
    department = db.Column(db.String(512), nullable=False)
    link_type = db.Column(db.String(32), nullable=False)
    description = db.Column(db.Text, nullable=True)
    sort_order = db.Column(db.Integer, default=0, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    policy = db.relationship("ObsPolicy", back_populates="interdependence_entries")


class ObsPolicyStakeholderEntry(db.Model):
    """Acteur de la cartographie parties prenantes (anneau d'implication)."""

    __tablename__ = "obs_policy_stakeholder_entries"

    id = db.Column(db.Integer, primary_key=True)
    obs_policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    ring_level = db.Column(db.Integer, nullable=False)
    actor_code = db.Column(db.String(128), nullable=False)
    description = db.Column(db.Text, nullable=True)
    sort_order = db.Column(db.Integer, default=0, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    policy = db.relationship("ObsPolicy", back_populates="stakeholder_entries")


class ObsPolicyRiskEntry(db.Model):
    """Ligne de matrice des risques pour une fiche politique de référence."""

    __tablename__ = "obs_policy_risk_entries"

    id = db.Column(db.Integer, primary_key=True)
    obs_policy_id = db.Column(
        db.Integer, db.ForeignKey("obs_policies.id", ondelete="CASCADE"), nullable=False, index=True
    )
    title = db.Column(db.String(512), nullable=False)
    impact = db.Column(db.Integer, nullable=False)
    probability = db.Column(db.Integer, nullable=False)
    description = db.Column(db.Text, nullable=True)
    template_key = db.Column(db.String(16), nullable=True)
    sort_order = db.Column(db.Integer, default=0, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)

    policy = db.relationship("ObsPolicy", back_populates="risk_entries")


class ObsPortalPageContent(db.Model):
    """Contenu éditorial des pages publiques (navbar, accueil, pages outils)."""

    __tablename__ = "obs_portal_page_content"

    id = db.Column(db.Integer, primary_key=True)
    page_key = db.Column(db.String(64), unique=True, nullable=False, index=True)
    content_json = db.Column(db.JSON, nullable=False, default=dict)
    created_at = db.Column(db.DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)


class ObsPortalNewsItem(db.Model):
    """Actualité / ressource affichée sur la page d'accueil du portail public."""

    __tablename__ = "obs_portal_news_items"

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(512), nullable=False)
    published_on = db.Column(db.Date, nullable=False, index=True)
    image_path = db.Column(db.String(512), nullable=False)
    image_file_name = db.Column(db.String(255), nullable=True)
    resource_type = db.Column(db.String(16), nullable=False, default="link", index=True)
    external_url = db.Column(db.String(1024), nullable=True)
    document_path = db.Column(db.String(512), nullable=True)
    document_file_name = db.Column(db.String(255), nullable=True)
    created_at = db.Column(db.DateTime(timezone=True), default=_utcnow, nullable=False)
    updated_at = db.Column(db.DateTime(timezone=True), default=_utcnow, onupdate=_utcnow, nullable=False)
