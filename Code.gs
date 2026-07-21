/**
 * AUTO-ARCHIVE GMAIL TO DRIVE & A BACKUP EMAIL ADDRESS
 *
 * 1. Checks for a user-configured Gmail label.
 * 2. Saves each message as a raw .eml file in a user-configured Drive folder.
 * 3. Sends a copy of the .eml file to a user-configured backup email address.
 * 4. Adds a completion label to prevent duplicate processing.
 */

function archiveEmailsToDriveAndBackup() {
  // ==========================================
  // CONFIGURATION - replace every YOUR_... placeholder before running
  // ==========================================

  const DRIVE_FOLDER_ID = "YOUR_GOOGLE_DRIVE_FOLDER_ID";
  const BACKUP_EMAIL = "YOUR_BACKUP_EMAIL_ADDRESS";
  const LABEL_SOURCE = "ArchivedMail";
  const LABEL_DONE = "ArchivedMail_Done";

  // ==========================================
  // MAIN LOGIC
  // ==========================================

  if (
    DRIVE_FOLDER_ID === "YOUR_GOOGLE_DRIVE_FOLDER_ID" ||
    BACKUP_EMAIL === "YOUR_BACKUP_EMAIL_ADDRESS"
  ) {
    throw new Error("Configure DRIVE_FOLDER_ID and BACKUP_EMAIL before running the script.");
  }

  // 1. Validate Labels & Folder
  const sourceLabel = GmailApp.getUserLabelByName(LABEL_SOURCE);

  // Get or Create the 'Done' label
  let doneLabel = GmailApp.getUserLabelByName(LABEL_DONE);
  if (!doneLabel) {
    // If it doesn't exist, create it automatically
    doneLabel = GmailApp.createLabel(LABEL_DONE);
  }

  if (!sourceLabel) {
    Logger.log(`Error: Source label '${LABEL_SOURCE}' not found in Gmail.`);
    return;
  }

  let driveFolder;
  try {
    driveFolder = DriveApp.getFolderById(DRIVE_FOLDER_ID);
  } catch (e) {
    Logger.log("Error: Invalid Drive Folder ID.");
    return;
  }

  // 2. Search for threads: Has 'ArchivedMail' BUT NOT 'ArchivedMail_Done'
  // This ensures we only process new items.
  const query = `label:${LABEL_SOURCE} -label:${LABEL_DONE}`;
  const threads = GmailApp.search(query);

  if (threads.length === 0) {
    Logger.log("No new emails to archive.");
    return;
  }

  Logger.log(`Processing ${threads.length} threads...`);

  // 3. Loop through found threads
  for (let i = 0; i < threads.length; i++) {
    const thread = threads[i];
    const messages = thread.getMessages();

    // Process every message in the thread (to ensure full conversation history)
    for (let j = 0; j < messages.length; j++) {
      const message = messages[j];

      try {
        // --- Prepare Metadata ---
        let subject = message.getSubject() || "No_Subject";
        // Sanitize filename (remove characters invalid in Google Drive)
        subject = subject.replace(/[\/\\?%*:|"<>]/g, '_');

        const dateStr = Utilities.formatDate(message.getDate(), Session.getScriptTimeZone(), "yyyy-MM-dd_HH-mm-ss");

        let sender = message.getFrom().replace(/[<>\/\\":]/g, '').trim();
        if (sender.length > 30) sender = sender.substring(0, 30); // Truncate sender if too long

        const filename = `${dateStr}_${sender}_${subject}.eml`;

        // --- Create Blob (The .eml file) ---
        const rawContent = message.getRawContent();
        const fileBlob = Utilities.newBlob(rawContent, "message/rfc822", filename);

        // --- Action A: Save to Drive ---
        // Check for duplicates in Drive first
        if (!driveFolder.getFilesByName(filename).hasNext()) {
          driveFolder.createFile(fileBlob);
          Logger.log(`Saved to Drive: ${filename}`);

          // --- Action B: Send to the backup email address ---
          MailApp.sendEmail({
            to: BACKUP_EMAIL,
            subject: `[Archived] ${subject}`,
            body: `Original Message Archived.\n\nDate: ${dateStr}\nFrom: ${message.getFrom()}`,
            attachments: [fileBlob]
          });
          Logger.log(`Sent to backup email: ${BACKUP_EMAIL}`);

        } else {
          Logger.log(`Skipped duplicate: ${filename}`);
        }

      } catch (err) {
        Logger.log(`Error processing message: ${err.toString()}`);
      }
    }

    // 4. Mark as Done
    // Apply 'ArchivedMail_Done' so script skips it next time
    thread.addLabel(doneLabel);
  }
}
