-- Lets teachers and admins hide a lesson, and records lessons added by an admin.
-- Additive only. Run it with: npm run db:migrate (safe to repeat, applied changes are skipped).

ALTER TABLE Lesson ADD COLUMN HiddenBy ENUM('Admin','Teacher') NULL;

ALTER TABLE Lesson ADD COLUMN AddedByAdminID INT NULL;

ALTER TABLE Lesson ADD CONSTRAINT fk_lesson_added_by_admin
    FOREIGN KEY (AddedByAdminID) REFERENCES Admin(AdminID) ON DELETE SET NULL;
