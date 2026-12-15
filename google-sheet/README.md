# Save webinar leads to a Google Sheet

1. Create a new Google Sheet (any name). Leave it empty; the script adds the headers.
2. Open **Extensions > Apps Script**, delete the sample code, paste in `Code.gs`, and save.
3. Click **Deploy > New deployment**, choose type **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
4. Authorize when asked, then copy the **Web app URL** (ends in `/exec`).
5. In `index.html`, set `SHEET_WEBHOOK_URL` to that URL, then deploy the site.
6. Submit the form once on the live site. An `ASM Leads Form` tab should appear with your row.

## Notes
- After editing `Code.gs` later, use **Deploy > Manage deployments > Edit > New version**, or the old code keeps running.
- The browser can't read the response (no-cors), so check the Sheet to confirm leads arrive.
- Keep the Sheet private. Anyone with the web app URL can add rows but cannot read them.
- Mention in your privacy policy that you store name, email and phone.
