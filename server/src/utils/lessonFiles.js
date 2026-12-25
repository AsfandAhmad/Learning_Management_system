import path from "path";
import { parseDocuments } from "./curriculum.js";
import { deleteFile, removeUploadFolder, resolveUpload } from "./fileUpload.js";

// Resolves a stored URL only when it lies in this lesson's own folder, so a lesson that merely
// links to another lesson's upload can never cause that file to be deleted.
const ownFile = (url, ...folder) => {
  const prefix = `/uploads/${folder.join("/")}/`;
  const filePath = resolveUpload(url);
  const name = path.posix.basename(url || "");
  return filePath && filePath === resolveUpload(prefix + name) ? filePath : null;
};

export const deleteLessonVideoFile = (lesson, url) =>
  deleteFile(ownFile(url, "videos", lesson.CourseID, lesson.LessonID));

export const deleteDocumentFile = (lesson, url) => deleteFile(ownFile(url, "documents", lesson.CourseID));

export async function deleteLessonFiles(lesson) {
  parseDocuments(lesson.ResourceFiles).forEach(({ fileURL }) => deleteDocumentFile(lesson, fileURL));
  await removeUploadFolder("videos", lesson.CourseID, lesson.LessonID);
}
