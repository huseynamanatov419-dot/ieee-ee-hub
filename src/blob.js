// Direct-to-Blob uploads for the "Add file" window (bundled by Vite, used by public/js/upload.js)
import { upload } from "@vercel/blob/client";
window.blobUpload = upload;
