export interface CadArtifactKeys {
    step: string;
    stl: string;
    obj: string;
    glb: string;
}
export declare function cadArtifactKeys(owner: string, modelId: string, createdAt: Date): CadArtifactKeys;
