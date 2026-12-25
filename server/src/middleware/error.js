import multer from "multer";

export function notFound(req, res) {
  res.status(404).json({ message: "Route not found" });
}

function describeError(err) {
  if (err instanceof multer.MulterError) {
    const message = err.code === "LIMIT_FILE_SIZE" ? "The file is too large" : err.message;
    return { status: 400, message };
  }

  const status = err.status || err.statusCode;
  if (status >= 400 && status < 500) {
    // sendFile errors include the absolute path on disk
    const message = err.code === "ENOENT" ? "File not found" : err.message;
    return { status, message };
  }

  const isDevelopment = process.env.NODE_ENV === "development";
  return {
    status: status >= 500 && status < 600 ? status : 500,
    message: (isDevelopment && err.message) || "Server error"
  };
}

export function errorHandler(err, req, res, next) {
  if (res.headersSent) return next(err);

  const { status, message } = describeError(err);
  if (status >= 500) console.error(`${req.method} ${req.path} failed:`, err);
  res.status(status).json({ message });
}
