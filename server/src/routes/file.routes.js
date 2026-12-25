import express, { Router } from "express";
import path from "path";
import { uploadsDir, isInlineSafe } from "../utils/fileUpload.js";

const router = Router();

const staticOptions = {
  index: false,
  redirect: false,
  setHeaders: (res, filePath) => {
    res.setHeader("X-Content-Type-Options", "nosniff");
    if (!isInlineSafe(filePath)) res.setHeader("Content-Disposition", "attachment");
  }
};

// Older student submissions were stored below documents/<course>/lecture_<id>_submissions.
const blockSubmissions = (req, res, next) => {
  let requested;
  try {
    requested = decodeURIComponent(req.path);
  } catch {
    return res.status(400).json({ message: "Invalid file path" });
  }
  if (/submissions/i.test(requested)) return res.status(404).json({ message: "File not found" });
  next();
};

// Only these folders are public. CVs and submissions go through authenticated endpoints.
router.use("/videos", express.static(path.join(uploadsDir, "videos"), staticOptions));
router.use("/thumbnails", express.static(path.join(uploadsDir, "thumbnails"), staticOptions));
router.use("/documents", blockSubmissions, express.static(path.join(uploadsDir, "documents"), staticOptions));

router.use((req, res) => res.status(404).json({ message: "File not found" }));

export default router;
