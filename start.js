const startButton = document.getElementById("start-button");

if (startButton) {
  startButton.addEventListener("click", () => {
    // Redirect to the main game
    window.location.href = "game.html";
  });
}
