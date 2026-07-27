// =========================
// AI FLASHCARD GENERATOR
// =========================

// Elements
const topicInput = document.getElementById("topic");
const generateBtn = document.getElementById("generate");
const cardsContainer = document.getElementById("cards");
const searchInput = document.getElementById("search");
const darkModeBtn = document.getElementById("darkMode");
const pdfBtn = document.getElementById("pdf");
const csvBtn = document.getElementById("csv");
const clearBtn = document.getElementById("clear");
const count = document.getElementById("count");
const loader = document.getElementById("loader");

let flashcards = [];

// =========================
// Load Saved Flashcards
// =========================

window.onload = () => {

    const saved = localStorage.getItem("flashcards");

    if (saved) {
        flashcards = JSON.parse(saved);
        displayFlashcards(flashcards);
    }

    if (localStorage.getItem("theme") === "dark") {
        document.body.classList.add("dark");
        darkModeBtn.innerHTML = "☀ Light Mode";
    }

};

// =========================
// Generate Flashcards
// =========================

generateBtn.addEventListener("click", generateFlashcards);

async function generateFlashcards() {

    const topic = topicInput.value.trim();

    if (!topic) {
        alert("Enter a topic");
        return;
    }

    loader.style.display = "block";
    generateBtn.disabled = true;

    try {

        const response = await fetch("/generate", {

            method: "POST",

            headers: {
                "Content-Type": "application/json"
            },

            body: JSON.stringify({ topic })

        });

        const data = await response.json();

        if (!response.ok) {
            alert(data.error || "Generation failed");
            return;
        }

        flashcards = data.flashcards;

        localStorage.setItem(
            "flashcards",
            JSON.stringify(flashcards)
        );

        displayFlashcards(flashcards);

    }

    catch (err) {

        console.error(err);

        alert("Server Error");

    }

    loader.style.display = "none";
    generateBtn.disabled = false;

}

// =========================
// Display Flashcards
// =========================

function displayFlashcards(cards) {

    cardsContainer.innerHTML = "";

    count.innerHTML = "Flashcards : " + cards.length;

    cards.forEach(card => {

        const div = document.createElement("div");

        div.className = "card";

        div.innerHTML = `

        <div class="inner-card">

            <div class="front">
                ${card.question}
            </div>

            <div class="back">
                ${card.answer}
            </div>

        </div>

        `;

        div.onclick = () => div.classList.toggle("flip");

        cardsContainer.appendChild(div);

    });

}

// =========================
// Search
// =========================

searchInput.addEventListener("keyup", () => {

    const value = searchInput.value.toLowerCase();

    const filtered = flashcards.filter(card =>

        card.question.toLowerCase().includes(value) ||

        card.answer.toLowerCase().includes(value)

    );

    displayFlashcards(filtered);

});

// =========================
// Dark Mode
// =========================

darkModeBtn.onclick = () => {

    document.body.classList.toggle("dark");

    if (document.body.classList.contains("dark")) {

        localStorage.setItem("theme", "dark");

        darkModeBtn.innerHTML = "☀ Light Mode";

    }

    else {

        localStorage.setItem("theme", "light");

        darkModeBtn.innerHTML = "🌙 Dark Mode";

    }

};

// =========================
// PDF
// =========================

pdfBtn.onclick = () => {

    if (flashcards.length === 0) {
        alert("No flashcards available");
        return;
    }

    const { jsPDF } = window.jspdf;

    const doc = new jsPDF();

    let y = 20;

    flashcards.forEach((card, i) => {

        doc.text(`${i + 1}. ${card.question}`, 10, y);

        y += 8;

        doc.text(card.answer, 15, y);

        y += 12;

        if (y > 270) {

            doc.addPage();

            y = 20;

        }

    });

    doc.save("Flashcards.pdf");

};

// =========================
// CSV
// =========================

csvBtn.onclick = () => {

    if (flashcards.length === 0) {
        alert("No flashcards available");
        return;
    }

    let csv = "Question,Answer\n";

    flashcards.forEach(card => {

        csv += `"${card.question}","${card.answer}"\n`;

    });

    const blob = new Blob([csv], {

        type: "text/csv"

    });

    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");

    a.href = url;

    a.download = "flashcards.csv";

    a.click();

};

// =========================
// Clear
// =========================

clearBtn.onclick = () => {

    if (!confirm("Clear all flashcards?"))
        return;

    flashcards = [];

    localStorage.removeItem("flashcards");

    displayFlashcards([]);

};

// =========================
// Enter Key
// =========================

topicInput.addEventListener("keypress", (e) => {

    if (e.key === "Enter")
        generateFlashcards();

});

console.log("AI Flashcard Generator Loaded");