# Gmail 邮件自动归档到 Google Drive

[English](README.md) | 中文

> **作者声明**
>
> - `Code.gs` 由 Gemini 3.1 Pro 编写，并经人工核对与验证。
> - README 文档由 OpenAI GPT-5.6 Sol 编写，并经人工核对。

这是一个用于 Google Apps Script（GAS）的按需邮件归档脚本。给 Gmail 对话添加指定标签后，脚本会在后台：

1. 将对话中的每封邮件保存为通用的 `.eml` 文件；
2. 把文件存入指定的 Google Drive 文件夹；
3. 将同一份 `.eml` 作为附件发送到另一个备份邮箱；
4. 给对话添加“已完成”标签，避免下次重复处理。

脚本运行在 Google 的服务器上，因此电脑不需要保持开机。它不需要发布为 Web App，也不需要设置 Deployment，只需配置一个时间驱动的触发器。

## 使用前准备

- 一个 Gmail 或 Google Workspace 邮箱；
- 一个用于存放 `.eml` 文件的 Google Drive 文件夹；
- 一个接收异地备份的邮箱；
- 在 Gmail 中创建一个源标签，例如 `ArchivedMail`。

完成标签（默认是 `ArchivedMail_Done`）不需要手动创建，脚本首次运行时会自动创建。

## 1. 填写配置

打开 `Code.gs`，修改文件顶部的配置：

```javascript
const DRIVE_FOLDER_ID = "YOUR_GOOGLE_DRIVE_FOLDER_ID";
const BACKUP_EMAIL = "YOUR_BACKUP_EMAIL_ADDRESS";
const LABEL_SOURCE = "ArchivedMail";
const LABEL_DONE = "ArchivedMail_Done";
```

必须填写的项目：

- `DRIVE_FOLDER_ID`：目标 Google Drive 文件夹的 ID。打开该文件夹后，复制网址中 `/folders/` 后面的部分。例如，网址为 `https://drive.google.com/drive/folders/EXAMPLE_FOLDER_ID` 时，填写 `EXAMPLE_FOLDER_ID`，不要填写整个网址。
- `BACKUP_EMAIL`：用于接收 `.eml` 附件的完整邮箱地址，可以是 Yahoo、Outlook 或其他邮箱。

可按需修改的项目：

- `LABEL_SOURCE`：手动添加到待归档邮件上的 Gmail 标签；必须先在 Gmail 中创建。
- `LABEL_DONE`：脚本处理完成后自动添加的标签，用来防止重复归档。

仓库中的占位符不包含任何可用账号或文件夹信息。请不要把填写了个人信息的版本提交到公开仓库。

## 2. 安装到 Google Apps Script

1. 打开 [Google Apps Script](https://script.google.com/) 并新建项目。
2. 用本仓库的 `Code.gs` 覆盖编辑器中的默认代码。
3. 填写上述配置并保存。
4. 在函数下拉菜单中选择 `autoArchiveToDriveAndYahoo`，手动运行一次。
5. 按提示授权脚本访问 Gmail、Google Drive 和发送邮件功能。

这是仅供自己使用的脚本。首次授权时 Google 可能显示“应用未经验证”的提示，请确认当前登录账号和脚本内容无误后再继续授权。

## 3. 设置自动运行

在 Apps Script 项目左侧打开“触发器”（闹钟图标），添加触发器并设置：

- 要运行的函数：`autoArchiveToDriveAndYahoo`
- 要运行的部署：`Head`
- 事件来源：`时间驱动`
- 时间类型：`分钟定时器`
- 间隔：例如每 5 分钟，或根据需要改为每小时

无需点击右上角的“部署”。保存触发器后，脚本会在后台定期检查待归档邮件。

## 日常使用

在 Gmail 网页或手机 App 中，给需要归档的邮件或对话添加 `LABEL_SOURCE` 所指定的标签。触发器下次运行时会完成归档。

默认配置下，处理成功后，同一对话会同时拥有：

- `ArchivedMail`：表示这是你选择归档的邮件；
- `ArchivedMail_Done`：表示脚本已经处理过该对话。

源标签会被保留。脚本只搜索“有源标签、没有完成标签”的对话，所以不会在每次运行时反复归档。

## 文件格式和命名

每封邮件会以原始 RFC 822 内容保存，MIME 类型为 `message/rfc822`，文件扩展名为 `.eml`。文件名格式为：

```text
yyyy-MM-dd_HH-mm-ss_发件人_主题.eml
```

`.eml` 是通用邮件格式，可以用 Thunderbird、Outlook 等客户端打开。邮件正文、原始头信息和附件都会包含在原始邮件内容中。

## 重要行为与注意事项

- Gmail 标签实际应用于整个对话（thread）。给一封邮件添加源标签时，脚本会归档该对话中当前存在的每一封邮件。
- 如果已完成的对话后来收到新回复，需要先移除该对话的完成标签，脚本才会再次检查它。已经存在于 Drive 中的同名文件会被跳过。
- 只有新写入 Drive 的文件才会发送到备份邮箱。如果 Drive 中已有同名文件，脚本也会跳过邮件发送。
- 当前脚本一次运行会处理所有搜索到的对话。一次给大量邮件加标签可能触发 Google 或收件方的发送配额/反垃圾限制，建议分批添加标签或降低触发频率。
- `.eml` 文件和备份邮件都可能包含隐私信息及附件。请妥善设置 Drive 文件夹权限，并保护备份邮箱账号。
- 目标邮箱拒收附件或 Google 服务临时失败时，可在 Apps Script 的“执行记录”中查看日志和错误。

## 停用

要停止自动归档，删除或停用 Apps Script 中的时间驱动触发器即可。删除触发器不会删除已经生成的 Drive 文件、备份邮件或 Gmail 标签。

## License

本项目使用 [GNU General Public License v3.0](LICENSE)。
