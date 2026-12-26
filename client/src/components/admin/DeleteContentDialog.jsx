import { lessonsAPI } from '../../api/services';
import ActionDialog from '../teacher/ActionDialog';

const describe = ({ Kind, SectionID, LessonID, LessonTitle, CourseTitle, DocID, FileName }) =>
  Kind === 'document'
    ? {
        title: `Delete ${FileName}?`,
        message: `This permanently deletes the file "${FileName}" from the lesson "${LessonTitle}" in ${CourseTitle}. The lesson itself stays.`,
        successMessage: `${FileName} was deleted`,
        request: () => lessonsAPI.deleteDocument(SectionID, LessonID, DocID),
      }
    : {
        title: `Delete ${LessonTitle}?`,
        message: `This permanently deletes the lesson "${LessonTitle}" from ${CourseTitle}, with its uploaded files, student notes and student progress. To keep it but remove it from the course, hide it instead.`,
        successMessage: `${LessonTitle} was deleted`,
        request: () => lessonsAPI.deleteLesson(SectionID, LessonID),
      };

export default function DeleteContentDialog({ item, onDeleted, onClose }) {
  const { request, ...text } = describe(item);
  const deleteItem = async () => {
    await request();
    await onDeleted();
  };

  return <ActionDialog {...text} confirmLabel="Delete" action={deleteItem} onClose={onClose} />;
}
