export interface UploadImageFile {
  uri: string;
  name?: string;
  type?: string;
}

export function buildFormData(
  fields: Record<string, unknown>,
  fileField?: { name: string; file: UploadImageFile },
): FormData {
  const form = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    if (value === undefined) continue;
    if (value === null) {
      form.append(key, 'null');
    } else if (typeof value === 'object') {
      form.append(key, JSON.stringify(value));
    } else {
      form.append(key, String(value));
    }
  }

  if (fileField) {
    const { name, file } = fileField;
    form.append(name, {
      uri: file.uri,
      name: file.name ?? `${name}.jpg`,
      type: file.type ?? 'image/jpeg',
    } as unknown as Blob);
  }

  return form;
}
