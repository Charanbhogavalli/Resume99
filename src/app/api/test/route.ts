import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import jpeg from "jpeg-js";
import jsQR from "jsqr";

export async function GET() {
  try {
    const filePath = 'C:\\Users\\chara\\.gemini\\antigravity\\brain\\b1e249d8-a9e6-499c-b6f8-157ad03292ff\\media__1780729167643.jpg';
    
    if (!fs.existsSync(filePath)) {
      return NextResponse.json({ error: "Original image not found." });
    }

    const fileBuffer = fs.readFileSync(filePath);
    const rawImageData = jpeg.decode(fileBuffer);
    const clampedArray = new Uint8ClampedArray(rawImageData.data);
    const code = jsQR(clampedArray, rawImageData.width, rawImageData.height);

    if (code) {
      return NextResponse.json({ status: "SUCCESS", data: code.data });
    }

    // Try cropped image
    const croppedPath = 'C:\\Users\\chara\\.gemini\\antigravity\\brain\\b1e249d8-a9e6-499c-b6f8-157ad03292ff\\scratch\\cropped_qr.jpg';
    if (fs.existsSync(croppedPath)) {
      const croppedBuffer = fs.readFileSync(croppedPath);
      const croppedData = jpeg.decode(croppedBuffer);
      const croppedClampedArray = new Uint8ClampedArray(croppedData.data);
      const croppedCode = jsQR(croppedClampedArray, croppedData.width, croppedData.height);
      
      if (croppedCode) {
        return NextResponse.json({ status: "SUCCESS_CROPPED", data: croppedCode.data });
      }
    }

    return NextResponse.json({ status: "FAILED", error: "Could not read QR code from original or cropped image." });
  } catch (err: any) {
    return NextResponse.json({ status: "ERROR", error: err.message });
  }
}
