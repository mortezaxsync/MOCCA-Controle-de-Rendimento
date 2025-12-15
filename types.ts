export interface CalculationResult {
  flourPerHour: number;
  branPerHour: number;
  totalPerHour: number;
  yieldPercentage: number;
  // Breakdown agora é essencial para a nova UI
  breakdown: {
    common: number;
    special: number;
    whole: number;
    glue: number;
  }
}