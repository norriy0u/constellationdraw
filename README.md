# ✨ Constellation Draw

**Draw Your Sky, Discover Your Myth**

Constellation Draw is an interactive, single-page web application that lets you paint your own starry sky and uncover ancient mythologies. Connect procedurally generated stars to create unique constellations, and watch as an AI engine crafts a custom mythological story based on your design.

![Constellation Draw](https://img.shields.io/badge/Status-Active-success)
![Tech Stack](https://img.shields.io/badge/Tech-HTML%20%7C%20CSS%20%7C%20JS-blue)
![Web Audio API](https://img.shields.io/badge/API-Web%20Audio-orange)

## ✨ Features

*   **Procedural Starfield:** A dynamic HTML5 Canvas rendering 200-300 unique stars with varying sizes, colors, and a mathematical phase-based twinkling effect. Includes a dense, diagonal "Milky Way" band and CSS-animated shooting stars.
*   **Interactive Drawing Engine:** Tap to highlight stars and connect them with animated golden lines. Fully responsive touch and mouse controls.
*   **Contextual Myth Generation:** A Mock AI engine analyzes the complexity of your drawn constellation to generate a rich, highly thematic mythological story (Greek, Norse, Aztec, Egyptian, or Indian) presented on a beautiful CSS parchment card.
*   **Celestial Ambient Audio:** A generative Web Audio API soundtrack featuring a continuous deep space drone (40Hz, 60Hz, 90Hz sine waves) and random ethereal pings.
*   **Museum & Export:** Click to instantly export your Canvas masterpiece as a `.png` file. The app also saves your discoveries locally using `localStorage` so you can revisit your creations in the "Museum" panel.
*   **Mystical UI:** Utilizes deep space colors, glowing gold accents, and frosted glassmorphism elements, paired with "Cinzel" and "EB Garamond" typography for an ancient, premium feel.

## 🛠️ Technology Stack

*   **Core:** Pure HTML5, CSS3, Vanilla JavaScript. Zero external dependencies or frameworks.
*   **Rendering:** Advanced HTML5 `<canvas>` rendering optimized with `requestAnimationFrame`.
*   **Audio:** Native Web Audio API (`AudioContext`, `OscillatorNode`, `GainNode`).
*   **Persistence:** HTML5 `localStorage` for the Museum grid.

## 🚀 Running Locally

You can run this project locally with any simple HTTP server.

1.  Clone the repository:
    ```bash
    git clone https://github.com/norriy0u/constellationdraw.git
    cd constellationdraw
    ```
2.  Start a local server. For example, using Node.js `http-server`:
    ```bash
    npx http-server .
    ```
3.  Open your browser and navigate to the provided local URL (e.g., `http://localhost:8080`).

## 📜 License

This project is open-source and available under the MIT License.
