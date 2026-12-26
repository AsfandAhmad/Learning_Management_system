import { useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { coursesAPI, lessonsAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import ActionDialog from './ActionDialog';
import { countOf } from '../../utils/format';
import LessonModal from './LessonModal';
import SectionCard from './SectionCard';
import SectionModal from './SectionModal';

/** Saves the position of every item that is not already where the new order puts it. */
function saveOrder(items, from, to, savePosition) {
  const ordered = [...items];
  ordered.splice(to, 0, ...ordered.splice(from, 1));
  return Promise.all(
    ordered.map((item, index) => (item.PositionOrder === index + 1 ? null : savePosition(item, index + 1)))
  );
}

/** `dialog` is one of { type: 'section', section }, { type: 'lesson', sectionId, lessonId } or { type: 'delete', ... }. */
export default function CurriculumTab({ course, reload }) {
  const toast = useToast();
  const [dialog, setDialog] = useState(null);
  const [busy, setBusy] = useState(false);
  const { CourseID: courseId, sections } = course;
  const closeDialog = () => setDialog(null);
  const lessons = sections.flatMap((section) => section.lessons);
  const hiddenCount = lessons.filter(({ HiddenBy }) => HiddenBy).length;

  const move = async (items, from, to, savePosition) => {
    setBusy(true);
    try {
      await saveOrder(items, from, to, savePosition);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not change the order'));
    }
    await reload();
    setBusy(false);
  };

  const toggleLesson = async ({ LessonID, HiddenBy }) => {
    setBusy(true);
    try {
      const { data } = await lessonsAPI.setVisibility(courseId, LessonID, !HiddenBy);
      toast.success(data.message);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not change who sees this lesson'));
    }
    await reload();
    setBusy(false);
  };

  const moveSection = (from, to) =>
    move(sections, from, to, (section, PositionOrder) =>
      coursesAPI.updateSection(courseId, section.SectionID, { PositionOrder })
    );

  const moveLesson = (section, from, to) =>
    move(section.lessons, from, to, (lesson, PositionOrder) =>
      lessonsAPI.updateLesson(section.SectionID, lesson.LessonID, { PositionOrder })
    );

  const askToDelete = (what, item, message, request) =>
    setDialog({
      type: 'delete',
      title: `Delete ${what}?`,
      message: `"${item.Title}" ${message}`,
      successMessage: `${what[0].toUpperCase()}${what.slice(1)} deleted`,
      action: async () => {
        await request();
        await reload();
      },
    });

  const deleteSection = (section) =>
    askToDelete(
      'section',
      section,
      section.lessons.length > 0
        ? `and its ${countOf(section.lessons.length, 'lesson')} will be permanently deleted, including uploaded files and student progress.`
        : 'will be permanently deleted.',
      () => coursesAPI.deleteSection(courseId, section.SectionID)
    );

  const deleteLesson = (section, lesson) =>
    askToDelete(
      'lesson',
      lesson,
      'will be permanently deleted, including its uploaded files and student progress.',
      () => lessonsAPI.deleteLesson(section.SectionID, lesson.LessonID)
    );

  const addSectionButton = (
    <Button icon="plus" onClick={() => setDialog({ type: 'section', section: null })}>
      Add section
    </Button>
  );

  const lessonSection = dialog?.type === 'lesson' && sections.find(({ SectionID }) => SectionID === dialog.sectionId);
  const lesson = (lessonSection && lessonSection.lessons.find(({ LessonID }) => LessonID === dialog.lessonId)) || null;
  // A lesson that has disappeared must not turn its open dialog into a "new lesson" form.
  const showLessonModal = lessonSection && (dialog.lessonId === null || lesson);

  return (
    <>
      {sections.length === 0 ? (
        <EmptyState
          icon="book"
          title="No sections yet"
          description="Sections group your lessons. Add the first one to start building the course."
          action={addSectionButton}
        />
      ) : (
        <div className="space-y-4">
          <Card className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-semibold text-text-dark">Course content</h2>
              <p className="text-sm text-text-muted">
                {countOf(sections.length, 'section')}, {countOf(lessons.length, 'lesson')}
                {hiddenCount > 0 && `, ${hiddenCount} hidden from students`}
              </p>
            </div>
            <div data-tour="course-add" className="flex flex-wrap gap-3">
              <Button to={`/teacher/lessons/new?course=${courseId}`} variant="outline" icon="video">
                Add a video or file
              </Button>
              {addSectionButton}
            </div>
          </Card>
          {sections.map((section, index) => (
            <SectionCard
              key={section.SectionID}
              section={section}
              index={index}
              count={sections.length}
              busy={busy}
              onMove={moveSection}
              onEdit={() => setDialog({ type: 'section', section })}
              onDelete={() => deleteSection(section)}
              onMoveLesson={(from, to) => moveLesson(section, from, to)}
              onAddLesson={() => setDialog({ type: 'lesson', sectionId: section.SectionID, lessonId: null })}
              onEditLesson={({ LessonID }) =>
                setDialog({ type: 'lesson', sectionId: section.SectionID, lessonId: LessonID })
              }
              onToggleLesson={toggleLesson}
              onDeleteLesson={(item) => deleteLesson(section, item)}
            />
          ))}
        </div>
      )}

      {dialog?.type === 'section' && (
        <SectionModal courseId={courseId} section={dialog.section} onSaved={reload} onClose={closeDialog} />
      )}
      {showLessonModal && (
        <LessonModal
          section={lessonSection}
          lesson={lesson}
          onCreated={async (lessonId) => {
            await reload();
            // The dialog may have been closed, or replaced, while the lesson was being saved.
            setDialog((current) =>
              current?.type === 'lesson' && current.lessonId === null ? { ...current, lessonId } : current
            );
          }}
          onChanged={reload}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <ActionDialog
          title={dialog.title}
          message={dialog.message}
          confirmLabel="Delete"
          successMessage={dialog.successMessage}
          action={dialog.action}
          onClose={closeDialog}
        />
      )}
    </>
  );
}
