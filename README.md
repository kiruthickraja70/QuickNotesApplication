# Quick Note Application (TASK1)

A single-page notes app built with HTML, CSS, JavaScript, Python Flask, and SQLite.

## Features
- Create and save notes
- Display saved notes without refreshing the page
- Delete notes
- Store notes persistently in SQLite

## Requirements
- Python 3.9 or newer
- pip

## Run locally

1. Extract the ZIP file and open the `QuickNoteApplication` folder in VS Code.
2. Open a terminal in that folder.
3. (Optional but recommended) Create and activate a virtual environment:

   **Windows**
   ```bash
   python -m venv venv
   venv\Scripts\activate
   ```

   **macOS/Linux**
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

4. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

5. Start the application:
   ```bash
   python app.py
   ```

6. Open http://127.0.0.1:5000 in your browser.

The `notes.db` SQLite database is created automatically the first time the app starts. Keep it in the project folder to retain saved notes.
