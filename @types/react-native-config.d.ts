declare module 'react-native-config' {
    export interface NativeConfig {
        API_BASE_URL: string;
        WS_BASE_URL: string;
        OVERLAY_BASE_URL: string;
        APP_ENV: string;
        REQUEST_TIMEOUT_MS: string;
        HOT_UPDATER_SUPABASE_URL: string;
        HOT_UPDATER_API_KEY: string;
    }

    export const Config: NativeConfig;
    export default Config;
}
