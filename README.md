# Archive Gmail Messages to Google Drive

English | [中文](README-zh.md)

> **Authorship**
>
> - `Code.gs` was written by Gemini 3.1 Pro and was reviewed and verified by a human.
> - The README documentation was written by OpenAI GPT-5.6 Sol and was reviewed by a human.

This Google Apps Script provides on-demand email archiving. After you apply a configured Gmail label to a conversation, the script runs in the background and:

1. Saves every message in the conversation as a standard `.eml` file.
2. Stores the files in a specified Google Drive folder.
3. Sends each `.eml` file as an attachment to a separate backup email address.
4. Adds a completion label to the conversation to prevent repeated processing.

The script runs on Google's servers, so your computer does not need to remain on. It does not need to be published as a web app and requires no deployment. You only need to configure a time-driven trigger.

## Prerequisites

- A Gmail or Google Workspace account
- A Google Drive folder in which to store the `.eml` files
- A separate email address that will receive backup copies
- A source label created in Gmail, such as `ArchivedMail`

You do not need to create the completion label manually. By default it is named `ArchivedMail_Done`, and the script creates it on its first run if necessary.

## 1. Configure the script

Open `Code.gs` and edit the configuration near the top of the file:

```javascript
const DRIVE_FOLDER_ID = "YOUR_GOOGLE_DRIVE_FOLDER_ID";
const BACKUP_EMAIL = "YOUR_BACKUP_EMAIL_ADDRESS";
const LABEL_SOURCE = "ArchivedMail";
const LABEL_DONE = "ArchivedMail_Done";
```

Required settings:

- `DRIVE_FOLDER_ID`: The ID of the destination Google Drive folder. Open the folder and copy the part of its URL after `/folders/`. For example, if the URL is `https://drive.google.com/drive/folders/EXAMPLE_FOLDER_ID`, enter only `EXAMPLE_FOLDER_ID`, not the complete URL.
- `BACKUP_EMAIL`: The complete email address that will receive the `.eml` attachments. Use an account with enough storage for your archive.

Optional settings:

- `LABEL_SOURCE`: The Gmail label you manually apply to conversations that should be archived. You must create this label in Gmail before running the script.
- `LABEL_DONE`: The label the script adds after processing a conversation, preventing it from being archived repeatedly.

The placeholders committed to this repository do not contain usable account or folder information. Do not commit a personally configured copy of the script to a public repository.

## 2. Install it in Google Apps Script

1. Open [Google Apps Script](https://script.google.com/) and create a new project.
2. Replace the default editor contents with this repository's `Code.gs`.
3. Fill in the configuration values and save the project.
4. Select `archiveEmailsToDriveAndBackup` from the function menu and run it once manually.
5. Follow the prompts to authorize access to Gmail, Google Drive, and email sending.

This script is intended for your own account. Google may display an “app isn't verified” warning during the initial authorization. Check that you are signed in to the correct account and review the script before continuing.

## 3. Schedule automatic runs

Open **Triggers** (the clock icon) in the left sidebar of the Apps Script project. Add a trigger with these settings:

- Function to run: `archiveEmailsToDriveAndBackup`
- Deployment: `Head`
- Event source: `Time-driven`
- Time-based trigger type: `Minutes timer`
- Interval: for example, every 5 minutes, or every hour if preferred

You do not need to click **Deploy**. After you save the trigger, the script periodically checks for conversations awaiting archival.

## Daily use

In Gmail on the web or in the mobile app, apply the label specified by `LABEL_SOURCE` to a message or conversation. The script will archive it the next time the trigger runs.

With the default configuration, a successfully processed conversation retains both labels:

- `ArchivedMail` indicates that you selected the conversation for archival.
- `ArchivedMail_Done` indicates that the script has processed it.

The source label remains in place. The script only searches for conversations that have the source label but do not have the completion label, preventing repeated archival on every run.

## File format and naming

Each message is saved as its original RFC 822 content with the `message/rfc822` MIME type and an `.eml` extension. Filenames use this format:

```text
yyyy-MM-dd_HH-mm-ss_sender_subject.eml
```

`.eml` is a widely supported email format that can be opened in clients such as Thunderbird and Outlook. The original content includes the message body, headers, and attachments.

## Important behavior and limitations

- Gmail labels operate on entire conversations (threads). Applying the source label to one message causes the script to archive every message currently in that conversation.
- If a completed conversation later receives a new reply, remove its completion label so the script will inspect it again. Files with names that already exist in Drive will be skipped.
- A file is sent to the backup email address only when it is newly written to Drive. If a file with the same name already exists, the email is also skipped.
- The current script processes all matching conversations during one run. Applying the label to many conversations at once may encounter Google sending quotas or the recipient's spam controls. Apply labels in batches or use a less frequent trigger when archiving large quantities.
- `.eml` files and backup messages may contain private information and attachments. Restrict access to the Drive folder and secure the backup email account.
- If the destination rejects an attachment or a Google service temporarily fails, check **Executions** in Apps Script for logs and errors.

## Disable automatic archiving

Disable or delete the time-driven trigger in Apps Script. Removing the trigger does not delete existing Drive files, backup messages, or Gmail labels.

## License

This project is licensed under the [GNU General Public License v3.0](LICENSE).
