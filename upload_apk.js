const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const supabaseUrl = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const apkDir =
  process.env.APK_OUTPUT_DIR ||
  "D:/projects/CarProjects/in_trust_project/build/app/outputs/flutter-apk";

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    "Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in your local environment before uploading."
  );
  process.exit(1);
}

async function main() {
  const files = fs.readdirSync(apkDir);
  const releaseFile =
    files.find((file) => file.endsWith(".apk") && !file.includes("debug")) ||
    files.find((file) => file.endsWith(".apk"));

  if (!releaseFile) {
    throw new Error(`No APK file found in ${apkDir}`);
  }

  const apkPath = path.join(apkDir, releaseFile);
  const fileBuffer = fs.readFileSync(apkPath);
  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  console.log(
    `Uploading ${releaseFile} (${(fileBuffer.length / (1024 * 1024)).toFixed(2)} MB)...`
  );

  const { error } = await supabase.storage
    .from("app-releases")
    .upload("InTrust_App.apk", fileBuffer, {
      contentType: "application/vnd.android.package-archive",
      upsert: true,
    });

  if (error) throw error;

  const { data } = supabase.storage
    .from("app-releases")
    .getPublicUrl("InTrust_App.apk");

  console.log("Upload completed.");
  console.log(data.publicUrl);
}

main().catch((error) => {
  console.error("APK upload failed:", error.message || error);
  process.exitCode = 1;
});
