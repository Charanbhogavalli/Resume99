import * as admin from "firebase-admin";

const serviceAccountStr = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
let serviceAccount = null;

if (serviceAccountStr) {
  try {
    // Handle potential base64 encoding or raw JSON string
    if (serviceAccountStr.startsWith("{")) {
      serviceAccount = JSON.parse(serviceAccountStr);
    } else {
      serviceAccount = JSON.parse(Buffer.from(serviceAccountStr, "base64").toString("utf-8"));
    }
  } catch (e) {
    console.error("Failed to parse FIREBASE_SERVICE_ACCOUNT_KEY", e);
  }
}

let adminDbInstance: any = null;
let adminAuthInstance: any = null;
let adminStorageInstance: any = null;

if (serviceAccount) {
  if (!admin.apps.length) {
    admin.initializeApp({
      credential: admin.credential.cert(serviceAccount),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || `${serviceAccount.project_id}.appspot.com`,
    });
  }
  adminDbInstance = admin.firestore();
  adminAuthInstance = admin.auth();
  adminStorageInstance = admin.storage();
}

export const adminDb = adminDbInstance;
export const adminAuth = adminAuthInstance;
export const adminStorage = adminStorageInstance;
