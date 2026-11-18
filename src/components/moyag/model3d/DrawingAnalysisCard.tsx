import {
  drawingConfidenceLabel,
  drawingFeatureLabel,
  drawingGearPlacementLabel,
  drawingGearPlacementNeedsConfirmation,
  drawingHasGear,
  drawingHasStructuredLayers,
  drawingViewLabel,
  type DrawingAnalysis,
} from "@/lib/model3d/drawing-analysis";

function confidenceClass(confidence: number): string {
  if (confidence >= 0.8) return "text-emerald-600";
  if (confidence >= 0.55) return "text-amber-600";
  return "text-destructive";
}

export function DrawingAnalysisCard({ analysis }: { analysis: DrawingAnalysis }) {
  const dimensions = analysis.dimensions.slice(0, 8);
  const features = analysis.features.slice(0, 8);
  const missing = analysis.missing.slice(0, 6);
  const hasGear = drawingHasGear(analysis);
  const gearNeedsConfirmation = drawingGearPlacementNeedsConfirmation(analysis);
  const hasStructuredLayers = drawingHasStructuredLayers(analysis);

  return (
    <section
      data-drawing-analysis="cad"
      className="space-y-2 rounded-lg border border-primary/30 bg-primary/5 p-2.5"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-[10px] font-medium text-primary">CAD 图纸 · 已识别</p>
          <p className="mt-0.5 text-[12px] font-semibold leading-4 text-foreground">先核对识别结果，再生成 CAD 方案</p>
        </div>
        <span className={`shrink-0 text-[10px] font-medium ${confidenceClass(analysis.confidence)}`}>
          {drawingConfidenceLabel(analysis.confidence)}
        </span>
      </div>

      <p className="text-[10px] leading-4 text-muted-foreground">{analysis.summary}</p>

      {analysis.views.length ? (
        <div className="flex flex-wrap gap-1">
          {analysis.views.map((view, index) => (
            <span
              key={`${view.type}-${index}`}
              className="rounded border border-border/70 bg-background/70 px-1.5 py-0.5 text-[9px] text-muted-foreground"
              title={view.description}
            >
              {drawingViewLabel(view.type)} · {drawingConfidenceLabel(view.confidence)}
            </span>
          ))}
        </div>
      ) : null}

      {dimensions.length ? (
        <div className="space-y-1">
          <p className="text-[9px] font-medium text-muted-foreground">尺寸标注</p>
          <div className="space-y-0.5">
            {dimensions.map((dimension, index) => (
              <div key={`${dimension.label}-${index}`} className="flex items-center gap-1.5 text-[10px]">
                <span className="min-w-0 flex-1 truncate text-foreground" title={dimension.label}>
                  {dimension.label}
                </span>
                <span className="shrink-0 font-medium text-foreground">
                  {dimension.value}{dimension.unit === "unknown" ? "" : dimension.unit}
                </span>
                <span className={`shrink-0 ${confidenceClass(dimension.confidence)}`}>
                  {drawingConfidenceLabel(dimension.confidence)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {features.length ? (
        <div className="space-y-1">
          <p className="text-[9px] font-medium text-muted-foreground">结构特征</p>
          <div className="flex flex-wrap gap-1">
            {features.map((feature, index) => (
              <span
                key={`${feature.type}-${index}`}
                className="rounded border border-border/70 bg-background/70 px-1.5 py-0.5 text-[9px] text-muted-foreground"
                title={feature.description}
              >
                {drawingFeatureLabel(feature.type)} × {feature.count}
              </span>
            ))}
          </div>
        </div>
      ) : null}

      {hasStructuredLayers && analysis.layers ? (
        <div className="space-y-1">
          <p className="text-[9px] font-medium text-muted-foreground">分层结构</p>
          <div className="space-y-0.5">
            {analysis.layers.map((layer, index) => (
              <div key={`${layer.label}-${index}`} className="flex items-center gap-1.5 text-[10px]">
                <span className="shrink-0 rounded border border-border/70 bg-background/70 px-1.5 py-0.5 text-[9px] text-muted-foreground">
                  {layer.label || `第 ${index + 1} 层`}
                </span>
                <span className="min-w-0 flex-1 truncate text-foreground" title={layer.description}>
                  {layer.description}
                </span>
                <span className={`shrink-0 ${confidenceClass(layer.confidence)}`}>
                  {drawingConfidenceLabel(layer.confidence)}
                </span>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      {hasGear ? (
        <div
          data-drawing-gear-placement={analysis.gearPlacement}
          className={`rounded-md border px-2 py-1.5 ${
            gearNeedsConfirmation
              ? "border-amber-500/30 bg-amber-500/10"
              : "border-border/70 bg-background/70"
          }`}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] text-muted-foreground">齿形位置</span>
            <span className={`text-[10px] font-medium ${gearNeedsConfirmation ? "text-amber-700" : "text-foreground"}`}>
              {gearNeedsConfirmation ? "待确认" : drawingGearPlacementLabel(analysis.gearPlacement)}
            </span>
          </div>
          {gearNeedsConfirmation && analysis.gearPlacement === "internal" ? (
            <p className="mt-0.5 text-[9px] leading-4 text-amber-700">识别倾向内齿圈：齿在内孔/内环边界，请确认后才会出件</p>
          ) : gearNeedsConfirmation && analysis.gearPlacement === "external" ? (
            <p className="mt-0.5 text-[9px] leading-4 text-amber-700">识别倾向外齿圈：齿在零件最外缘，请确认后才会出件</p>
          ) : analysis.gearPlacement === "internal" ? (
            <p className="mt-0.5 text-[9px] leading-4 text-muted-foreground">齿在内孔/内环边界，外圆保持完整环体</p>
          ) : analysis.gearPlacement === "external" ? (
            <p className="mt-0.5 text-[9px] leading-4 text-muted-foreground">齿在零件最外缘</p>
          ) : (
            <p className="mt-0.5 text-[9px] leading-4 text-amber-700">请确认为内齿圈还是外齿圈，确认前不会出现「确认出件」</p>
          )}
        </div>
      ) : null}

      {missing.length ? (
        <div className="rounded-md border border-amber-500/25 bg-amber-500/10 px-2 py-1.5">
          <p className="text-[9px] font-medium text-amber-700">待确认</p>
          <p className="mt-0.5 text-[10px] leading-4 text-muted-foreground">{missing.join(" · ")}</p>
        </div>
      ) : null}

      {analysis.notes.length ? (
        <p className="text-[9px] leading-4 text-muted-foreground">{analysis.notes.slice(0, 3).join(" · ")}</p>
      ) : null}
    </section>
  );
}
