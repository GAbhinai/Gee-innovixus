# Windows setup and account maintenance

Use these instructions only for a new installation or an account change. For daily startup see [START-HERE.txt](../START-HERE.txt).

## Changing your existing admin login
1. Start the website so the database is running. Keep that terminal open.
2. Open F:\Gee-Innovixus-Verified\.env.local privately in a text editor.
   Edit ADMIN_EMAIL and/or ADMIN_PASSWORD. Keep both fields populated.
   Choose a unique password of at least 12 characters, at most 72 UTF-8 bytes.
   Use a password manager and save your new credentials privately.
3. Save the file. In a second PowerShell terminal run:

    cd F:\Gee-Innovixus-Verified

    npm.cmd run update:admin
4. Wait for the update confirmation, then sign out and sign back in.
   The update preserves the admin ID and existing records. Editing the file
   alone does not update MongoDB. If the update fails, the existing login
   remains active. Correct the file and retry.

## Setting up on another Windows PC
Install Node.js 24 and MongoDB Community Server. Start MongoDB locally.
Extract the ZIP, then in its project directory run:

    npm.cmd ci
    Copy-Item env.example .env.local
    node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
Use the generated string for NEXTAUTH_SECRET in .env.local. Set your own
ADMIN_EMAIL, ADMIN_PASSWORD, and the following values for a local database:

    MONGODB_URI=mongodb://127.0.0.1:27017/geeinnovixus_dev
    NEXTAUTH_URL=http://127.0.0.1:4301
    APP_URL=http://127.0.0.1:4301
Leave unused third-party credentials empty. Save .env.local and run:

    npm.cmd run provision:admin

    npm.cmd run dev -- --hostname 127.0.0.1 --port 4301
Optional sample data on a fresh local database: npm.cmd run seed:content
Use the dev command for a standard MongoDB installation. The start:local
command targets the original private database on port 27029 only.


