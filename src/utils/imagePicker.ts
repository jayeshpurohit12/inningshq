import { Alert } from 'react-native';
import ImageCropPicker, { type Image } from 'react-native-image-crop-picker';
import type { UploadImageFile } from './formData';

export type ImageCropPreset = 'avatar' | 'logo' | 'icon';

const PRESET_DIMENSIONS: Record<
  ImageCropPreset,
  { width: number; height: number }
> = {
  avatar: { width: 400, height: 400 },
  logo: { width: 512, height: 512 },
  icon: { width: 512, height: 512 },
};

const ALLOWED_MIME = new Set([
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
  'image/heic',
  'image/heif',
]);

function normalizeFileUri(path: string): string {
  if (/^(https?:\/\/|file:\/\/|content:\/\/|ph:\/\/)/i.test(path)) return path;
  if (path.startsWith('/')) return `file://${path}`;
  return path;
}

function toUploadFile(img: Image, preset: ImageCropPreset): UploadImageFile {
  const mime = img.mime?.toLowerCase();
  const type =
    mime && ALLOWED_MIME.has(mime)
      ? mime === 'image/jpg'
        ? 'image/jpeg'
        : mime
      : 'image/jpeg';
  const ext = type.split('/')[1] || 'jpg';
  const filename = img.filename || `${preset}.${ext === 'jpeg' ? 'jpg' : ext}`;
  return {
    uri: normalizeFileUri(img.path),
    name: filename,
    type,
  };
}

function handlePickerError(err: unknown) {
  const code = (err as { code?: string } | null)?.code;
  if (code === 'E_PICKER_CANCELLED') return;
  if (code === 'E_NO_LIBRARY_PERMISSION' || code === 'E_NO_CAMERA_PERMISSION') {
    Alert.alert(
      'Permission required',
      'Allow camera or photo library access in Settings to upload an image.',
    );
    return;
  }
  Alert.alert('Could not select image', 'Please try another photo.');
}

async function openSource(
  source: 'camera' | 'library',
  preset: ImageCropPreset,
): Promise<UploadImageFile | null> {
  const { width, height } = PRESET_DIMENSIONS[preset];
  const options = {
    mediaType: 'photo' as const,
    cropping: true,
    cropperCircleOverlay: preset === 'avatar',
    width,
    height,
    compressImageQuality: 0.85,
    includeBase64: false,
    freeStyleCropEnabled: false,
  };

  try {
    const img =
      source === 'camera'
        ? await ImageCropPicker.openCamera(options)
        : await ImageCropPicker.openPicker(options);
    return toUploadFile(img, preset);
  } catch (err) {
    handlePickerError(err);
    return null;
  }
}

export function pickCroppedImage(
  preset: ImageCropPreset,
  title = 'Choose image',
): Promise<UploadImageFile | null> {
  return new Promise(resolve => {
    let settled = false;
    const finish = (value: UploadImageFile | null) => {
      if (settled) return;
      settled = true;
      resolve(value);
    };

    Alert.alert(
      title,
      'Select a source',
      [
        {
          text: 'Camera',
          onPress: () => {
            openSource('camera', preset).then(finish);
          },
        },
        {
          text: 'Photo Library',
          onPress: () => {
            openSource('library', preset).then(finish);
          },
        },
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => finish(null),
        },
      ],
      { cancelable: true, onDismiss: () => finish(null) },
    );
  });
}

export function cleanupPickedImage(file: UploadImageFile | null | undefined) {
  if (!file?.uri) return;
  ImageCropPicker.cleanSingle(file.uri).catch(() => {});
}
