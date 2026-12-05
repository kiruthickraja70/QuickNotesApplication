const noteInput = document.getElementById("noteInput");
const statusMessage = document.getElementById("status");
const saveButton = document.getElementById("saveButton");

noteInput.addEventListener("input", () => {
    const count = noteInput.value.length;
    document.getElementById("charCount").textContent =
        `${count} character${count === 1 ? "" : "s"}`;
});

noteInput.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
        event.preventDefault();
        saveNote();
    }
});

async function saveNote() {
    const content = noteInput.value.trim();

    if (!content) {
        statusMessage.textContent = "Please write a note before saving.";
        statusMessage.style.color = "#c23c49";
        noteInput.focus();
        return;
    }

    saveButton.disabled = true;
    statusMessage.textContent = "Saving...";
    statusMessage.style.color = "#777b90";

    try {
        const response = await fetch("/add_note", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ content })
        });
        const result = await response.json();

        if (!response.ok) {
            throw new Error(result.error || "Could not save the note.");
        }

        noteInput.value = "";
        document.getElementById("charCount").textContent = "0 characters";
        statusMessage.textContent = result.message;
        statusMessage.style.color = "#278354";
        await loadNotes();
    } catch (error) {
        statusMessage.textContent = error.message;
        statusMessage.style.color = "#c23c49";
    } finally {
        saveButton.disabled = false;
    }
}

async function loadNotes() {
    const notesList = document.getElementById("notesList");

    try {
        const response = await fetch("/get_notes");
        if (!response.ok) throw new Error("Could not load notes.");

        const notes = await response.json();
        document.getElementById("noteCount").textContent =
            `${notes.length} note${notes.length === 1 ? "" : "s"}`;

        notesList.replaceChildren();

        if (notes.length === 0) {
            const empty = document.createElement("p");
            empty.className = "empty-state";
            empty.textContent = "No notes yet. Write your first note above!";
            notesList.appendChild(empty);
            return;
        }

        notes.forEach(note => {
            const card = document.createElement("article");
            card.className = "note-card";

            const content = document.createElement("p");
            content.className = "note-content";
            content.textContent = note.content;

            const deleteButton = document.createElement("button");
            deleteButton.className = "delete-btn";
            deleteButton.textContent = "Delete";
            deleteButton.addEventListener("click", () => deleteNote(note.id));

            card.append(content, deleteButton);
            notesList.appendChild(card);
        });
    } catch (error) {
        notesList.textContent = error.message;
    }
}

async function deleteNote(id) {
    try {
        const response = await fetch(`/delete_note/${id}`, {
            method: "DELETE"
        });
        const result = await response.json();

        if (!response.ok) throw new Error(result.error || "Could not delete note.");
        statusMessage.textContent = result.message;
        statusMessage.style.color = "#278354";
        await loadNotes();
    } catch (error) {
        statusMessage.textContent = error.message;
        statusMessage.style.color = "#c23c49";
    }
}

loadNotes();
