import { BaseBiometricAndOcrEngine } from '../mother/BaseBiometricAndOcrEngine.ts';

export type VeterinaryBiometricMode = 'canine_rhinarium' | 'feline_periocular_muzzle';

/**
 * Child Class: MehreganBiometricEngine extends BaseBiometricAndOcrEngine
 * Specializes species classification (Canine Rhinarium vs Feline Periocular & Muzzle),
 * anatomical summaries, and veterinary biometric modality selection on top of Mother reconciliation.
 */
export class MehreganBiometricEngine extends BaseBiometricAndOcrEngine {
  constructor() {
    super({
      petBiometricMinSimilarity: 0.82,
      petBiometricReviewFloor: 0.64,
      ocrMinConfidence: 0.75,
    });
  }

  public detectSpeciesAndModality(speciesInput: string): {
    mode: VeterinaryBiometricMode;
    detectedSpecies: 'dog' | 'cat' | 'other';
    anatomicalSummaryFa: string;
  } {
    const isFelineHint = /گربه|cat|feline/i.test(String(speciesInput || ''));
    if (isFelineHint) {
      return {
        mode: 'feline_periocular_muzzle',
        detectedSpecies: 'cat',
        anatomicalSummaryFa: 'الگوی ترکیبی پوزه و خطوط دور چشم گربه (Periocular & Muzzle)',
      };
    }
    return {
      mode: 'canine_rhinarium',
      detectedSpecies: 'dog',
      anatomicalSummaryFa: 'الگوی درماتوگلیفیک شیارها و منخرین بینی سگ (Canine Rhinarium)',
    };
  }
}
