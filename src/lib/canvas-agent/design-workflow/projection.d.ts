import type { DesignRunView, RepairTarget } from "./types";
export interface DesignGraphNode {
    id: string;
    stepId: string;
    stepKey: string;
    kind: string;
    title: string;
    status: string;
    x: number;
    y: number;
    width: number;
    height: number;
    artifactIds: string[];
    repairTargets: RepairTarget[];
}
export interface DesignGraphEdge {
    id: string;
    source: string;
    target: string;
}
export interface DesignGraphProjection {
    nodes: DesignGraphNode[];
    edges: DesignGraphEdge[];
}
export declare function projectDesignRunToGraph(view: DesignRunView): DesignGraphProjection;
