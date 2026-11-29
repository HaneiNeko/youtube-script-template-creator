## Installation (detailed)

1. **Install Obsidian**:
   - Download Obsidian from [obsidian.md](https://obsidian.md)
   - Install it to a location of your choice (e.g., `C:\Program Files\Obsidian` or your Downloads folder)

2. **Find your Obsidian vault**:
   - Your vault is a folder where your notes are stored. The default location is:
     ```
     C:\Users\<YOUR_USERNAME>\Documents\Obsidian Vault
     ```
   - You can also create a new vault or use an existing one. The path to your vault is shown in Obsidian's settings (Settings → Files & Links → Vault location).

3. **Run the installation script**:
   - Navigate to the plugin directory: `cd "C:\Users\ChillaE\Documents\Projects\Obsidian Plugins\youtube-script-template"`
   - Run the `Install-Plugin.bat` script (double-click it or run it from PowerShell):
     ```
     Install-Plugin.bat
     ```
   - The script will:
     - Check for `main.js` and `manifest.json` in the same directory as the script
     - Verify that your vault exists at `%USERPROFILE%\Documents\Obsidian Vault`
     - Create the `.obsidian/plugins/youtube-script-template` folder inside your vault
     - Copy `manifest.json` and `main.js` (and `styles.css` if present) to that folder
     - Show you the target folder path
     - End with instructions to restart Obsidian

4. **Activate the plugin in Obsidian**:
   - Open Obsidian
   - Go to **Settings → Third-party plugins → Community plugins**
   - Click **Refresh** to load the new plugin
   - Toggle **Script Video Template Creator** to enable it
   - Restart Obsidian if prompted

5. **Use the plugin**:
   - Press `Ctrl+Alt+V` (or `Cmd+Alt+V` on macOS) to open the creation modal
   - Fill in the required fields (theme, duration, video type, platform)
   - Choose your language from the top menu
   - Click **Create** to generate your template

This tutorial covers everything from installing Obsidian to using the plugin, and it's aligned with the `.bat` script's functionality.