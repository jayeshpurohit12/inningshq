import {
  clampProgressPercent,
  hotUpdater,
  isAppUpdateAvailable,
  isForceOtaUpdate,
  type OtaUpdateInfo,
} from '../src/utils/app-updates';

const makeUpdate = (overrides: Partial<OtaUpdateInfo> = {}): OtaUpdateInfo =>
  ({
    id: 'bundle-2',
    message: 'Bug fixes',
    rolloutCohortCount: 100,
    shouldForceUpdate: false,
    status: 'UPDATE',
    targetCohorts: [],
    updateBundle: jest.fn(async () => true),
    ...overrides,
  }) as unknown as OtaUpdateInfo;

describe('app-updates (OTA only)', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  test('clampProgressPercent handles edge values', () => {
    expect(clampProgressPercent(NaN)).toBe(0);
    expect(clampProgressPercent(Infinity)).toBe(0);
    expect(clampProgressPercent(-0.2)).toBe(0);
    expect(clampProgressPercent(0.456)).toBe(46);
    expect(clampProgressPercent(1.8)).toBe(100);
  });

  test('isForceOtaUpdate matches force and rollback flags', () => {
    expect(isForceOtaUpdate(null)).toBe(false);
    expect(isForceOtaUpdate(makeUpdate({ shouldForceUpdate: false }))).toBe(
      false,
    );
    expect(isForceOtaUpdate(makeUpdate({ shouldForceUpdate: true }))).toBe(
      true,
    );
    expect(isForceOtaUpdate(makeUpdate({ status: 'ROLLBACK' }))).toBe(true);
  });

  test('isAppUpdateAvailable uses fingerprint strategy and absorbs ADOPT_RELEASE', async () => {
    const adoptUpdate = makeUpdate({ transitionKind: 'ADOPT_RELEASE' });
    (hotUpdater.checkForUpdate as jest.Mock).mockResolvedValueOnce(adoptUpdate);

    const res = await isAppUpdateAvailable();
    expect(hotUpdater.checkForUpdate).toHaveBeenCalledWith({
      updateStrategy: 'fingerprint',
    });
    expect(adoptUpdate.updateBundle).toHaveBeenCalledTimes(1);
    expect(res).toBe(false);
  });
});
