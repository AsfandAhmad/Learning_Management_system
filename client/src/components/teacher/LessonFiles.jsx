import { useState } from 'react';
import { fileUrl } from '../../api/http';
import { lessonsAPI } from '../../api/services';
import Icon from '../ui/Icon';
import ActionDialog from './ActionDialog';
import FileUpload from './FileUpload';
import IconButton from './IconButton';
import { lessonKind, uploadedVideoUrl } from './lessonContent';

const VIDEO_EXTENSIONS = ['.mp4', '.m4v', '.webm', '.ogv', '.ogg', '.mov'];
const DOCUMENT_EXTENSIONS = [
  '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.zip', '.txt', '.md', '.jpg', '.jpeg', '.png', '.webp',
];

function FileRow({ icon, name, url, onDelete }) {
  return (
    <li className="flex items-center gap-3 rounded-lg border border-border px-3 py-2">
      <Icon name={icon} className="h-5 w-5 shrink-0 text-primary" />
      <a
        href={fileUrl(url)}
        target="_blank"
        rel="noreferrer"
        className="min-w-0 flex-1 truncate rounded text-sm text-text-dark hover:text-primary hover:underline"
      >
        {name}
      </a>
      <IconButton icon="trash" danger label={`Delete ${name}`} onClick={onDelete} />
    </li>
  );
}

/** Uploads and lists the files of a saved lesson. */
export default function LessonFiles({ sectionId, lesson, onChanged }) {
  const [deleting, setDeleting] = useState(null);
  const { LessonID: lessonId, documents } = lesson;
  const videoUrl = uploadedVideoUrl(lesson);

  const confirmDelete = (name, request) =>
    setDeleting({
      name,
      action: async () => {
        await request();
        await onChanged();
      },
    });

  return (
    <div className="mt-6 space-y-6 border-t border-border pt-6">
      {(videoUrl || lessonKind(lesson) === 'Video') && (
        <section>
          <h3 className="mb-3 font-semibold text-text-dark">Video file</h3>
          {videoUrl && (
            <ul className="mb-3">
              <FileRow
                icon="video"
                name="Uploaded video"
                url={videoUrl}
                onDelete={() =>
                  confirmDelete('the uploaded video', () =>
                    lessonsAPI.deleteVideo(sectionId, lessonId, videoUrl.split('/').pop())
                  )
                }
              />
            </ul>
          )}
          <FileUpload
            buttonLabel={videoUrl ? 'Replace video' : 'Upload video'}
            hint={`MP4, WebM, OGG or MOV, up to 500 MB.${!videoUrl && lesson.ContentURL ? ' Replaces the video link.' : ''}`}
            extensions={VIDEO_EXTENSIONS}
            maxSizeMb={500}
            upload={(file, onProgress) => lessonsAPI.uploadVideo(sectionId, lessonId, file, onProgress)}
            onUploaded={onChanged}
          />
        </section>
      )}

      <section>
        <h3 className="mb-3 font-semibold text-text-dark">Documents</h3>
        {documents.length > 0 && (
          <ul className="mb-3 space-y-2">
            {documents.map((document) => (
              <FileRow
                key={document.docId}
                icon="file"
                name={document.fileName}
                url={document.fileURL}
                onDelete={() =>
                  confirmDelete(document.fileName, () =>
                    lessonsAPI.deleteDocument(sectionId, lessonId, document.docId)
                  )
                }
              />
            ))}
          </ul>
        )}
        <FileUpload
          buttonLabel="Upload documents"
          hint="PDF, Office, text, ZIP or image files, up to 100 MB each."
          extensions={DOCUMENT_EXTENSIONS}
          maxSizeMb={100}
          multiple
          upload={(file, onProgress) => lessonsAPI.uploadDocument(sectionId, lessonId, file, onProgress)}
          onUploaded={onChanged}
        />
      </section>

      {deleting && (
        <ActionDialog
          title="Delete file?"
          message={`This permanently deletes ${deleting.name}.`}
          confirmLabel="Delete"
          successMessage="File deleted"
          action={deleting.action}
          onClose={() => setDeleting(null)}
        />
      )}
    </div>
  );
}
