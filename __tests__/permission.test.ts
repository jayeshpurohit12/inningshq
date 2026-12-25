import {
  RESULTS,
  check,
  request,
  requestMultiple,
} from 'react-native-permissions';
import {
  checkAppPermission,
  checkAppPermissions,
  isPermissionBlocked,
  isPermissionGranted,
  requestAppPermission,
  requestAppPermissions,
  requestBroadcastMediaPermissions,
} from '../src/utils/permission';

describe('src/utils/permission', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('classifies granted, limited, denied, and blocked statuses', () => {
    expect(isPermissionGranted(RESULTS.GRANTED)).toBe(true);
    expect(isPermissionGranted(RESULTS.LIMITED)).toBe(true);
    expect(isPermissionGranted(RESULTS.DENIED)).toBe(false);
    expect(isPermissionBlocked(RESULTS.BLOCKED)).toBe(true);
    expect(isPermissionBlocked(RESULTS.DENIED)).toBe(false);
  });

  it('checks and requests single permissions', async () => {
    (check as jest.Mock).mockResolvedValueOnce(RESULTS.DENIED);
    const checked = await checkAppPermission('camera');
    expect(checked).toEqual({
      granted: false,
      blocked: false,
      status: RESULTS.DENIED,
    });

    (request as jest.Mock).mockResolvedValueOnce(RESULTS.GRANTED);
    const requested = await requestAppPermission('microphone');
    expect(requested).toEqual({
      granted: true,
      blocked: false,
      status: RESULTS.GRANTED,
    });
  });

  it('checks and requests multiple permissions', async () => {
    const checked = await checkAppPermissions([
      'camera',
      'microphone',
    ] as const);
    expect(checked.camera.granted).toBe(true);
    expect(checked.microphone.granted).toBe(true);

    const requested = await requestAppPermissions([
      'camera',
      'microphone',
    ] as const);
    expect(requested.camera.granted).toBe(true);
    expect(requested.microphone.granted).toBe(true);
  });

  it('flags anyBlocked when camera or microphone is blocked', async () => {
    (requestMultiple as jest.Mock).mockResolvedValueOnce({
      'android.permission.CAMERA': RESULTS.GRANTED,
      'android.permission.RECORD_AUDIO': RESULTS.BLOCKED,
      'ios.permission.CAMERA': RESULTS.GRANTED,
      'ios.permission.MICROPHONE': RESULTS.BLOCKED,
    });
    const res = await requestBroadcastMediaPermissions();
    expect(res.camera).toBe(true);
    expect(res.microphone).toBe(false);
    expect(res.anyBlocked).toBe(true);
  });
});
