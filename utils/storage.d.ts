// storage.d.ts
interface StorageGetResult {
  key: string;
  value: string;
  shared: boolean;
}

interface StorageSetResult {
  key: string;
  value: string;
  shared: boolean;
}

interface StorageDeleteResult {
  key: string;
  deleted: boolean;
  shared: boolean;
}

interface StorageListResult {
  keys: string[];
  prefix: string;
  shared: boolean;
}

export const storage: {
  get(key: string): Promise<StorageGetResult | null>;
  set(key: string, value: string): Promise<StorageSetResult | null>;
  delete(key: string): Promise<StorageDeleteResult | null>;
  list(prefix?: string): Promise<StorageListResult | null>;
};
