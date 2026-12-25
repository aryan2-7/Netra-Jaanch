/**
 * Adapter hook for Khaniya's calibrated Turning-E vision test.
 *
 * Expected integration (Dec 23–25):
 *   - Bank card (85.6 mm) screen calibration
 *   - 40 cm distance check (face estimate or 40 cm string fallback)
 *   - Randomized E orientation (up/down/left/right)
 *   - Pass/Refer decision using doctor-approved cut-off (temporary: 6/60)
 *
 * IMPORTANT: `eye` means the PERSON's 'right' or 'left' eye (not the screen's).
 * Returns: { eye: 'right' | 'left', result: 'pass' | 'refer', source: 'mock' | 'real' }
 */
export async function runVisionTest(eye, { useMockData = true, mockResult = 'pass' } = {}) {
  if (useMockData) {
    return {
      eye,
      result: mockResult === 'refer' ? 'refer' : 'pass',
      source: 'mock',
    };
  }

  // TODO (Khaniya): Launch interactive Turning-E session and return measured pass/refer with source: 'real'.
  return {
    eye,
    result: null,
    source: null,
  };
}
