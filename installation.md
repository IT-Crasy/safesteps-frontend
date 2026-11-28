# Install SafeSteps on Windows

## If you have a SafeSteps website address

1. Open the SafeSteps home page in Microsoft Edge. You should see **Start learning**.
2. In Edge, select **… → More tools → Apps → Install this site as an app**.
3. Select **Install**. To pin SafeSteps to the taskbar or Start menu, open `edge://apps` in Edge and select **Details** under SafeSteps. [Microsoft’s guide to installing and managing web apps](https://support.microsoft.com/en-US/edge/install-manage-or-uninstall-apps-in-microsoft-edge)

## If you have the source code or GitHub link

You can run all five lessons with built-in coach hints on your own PC. Only the frontend is required.

1. Install Node.js version 22.13 or later for Windows, including npm. [Download Node.js](https://nodejs.org/en/download)
2. Download the frontend from GitHub using **Code → Download ZIP** and extract it. If you already have the source, open the folder containing `package.json`. [SafeSteps frontend repository](https://github.com/IT-Crasy/safesteps-frontend)
3. In File Explorer, open the folder containing `package.json`, type `powershell` in the address bar and press **Enter**.
4. Run these commands one at a time. The first installs the project dependencies. The second starts SafeSteps.

   ```powershell
   npm.cmd ci
   npm.cmd run dev
   ```

5. Open the **Local** address printed in PowerShell (usually `http://localhost:5173/`) in Edge. Keep PowerShell open while practising.

To stop SafeSteps, press **Ctrl+C** in PowerShell. To practise again, open PowerShell in the same folder and run `npm.cmd run dev`. If you pinned this local copy in Edge, start the server before opening the shortcut.
