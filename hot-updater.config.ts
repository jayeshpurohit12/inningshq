import { reactNativeCli } from "@hot-updater/react-native/adapter";
import { supabaseDatabase, supabaseStorage } from "@hot-updater/supabase";
import { defineConfig, localSecrets, secret } from "hot-updater";
import { apiKeys, insights, remoteConfig } from "hot-updater/plugins";
import { existsSync } from "node:fs";

if (existsSync(".env.hotupdater")) {
  process.loadEnvFile(".env.hotupdater");
}

export default defineConfig({
  build: reactNativeCli(),
  storage: supabaseStorage({
    supabaseUrl: "https://zhzbajtqrlgypbnmkrob.supabase.co",
    supabaseServiceRoleKey: secret("HOT_UPDATER_SUPABASE_SERVICE_ROLE_KEY"),
    bucketName: "hot-updater-storage",
  }),
  database: supabaseDatabase({
    supabaseUrl: "https://zhzbajtqrlgypbnmkrob.supabase.co",
    supabaseServiceRoleKey: secret("HOT_UPDATER_SUPABASE_SERVICE_ROLE_KEY"),
  }),
  plugins: [apiKeys(), insights(), remoteConfig()],
  secrets: localSecrets(),
  updateStrategy: "fingerprint", // or "appVersion"
});
