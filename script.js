// This is the main game script that handles the UI and event listeners.
import { player } from "./player.js";
import { locations } from "./locations.js";
import { handleCommand, handleCombatTurn } from "./actions.js";
import { items } from './items.js';

// Global variables for DOM elements, initialized on window load.
let gameLog, commandInput, submitButton, attackButton, useItemButton, fleeButton, exitList, inventoryList, playerHealthEl, enemyHealthEl, enemyHealthContainer;

// Function to write messages to the game log
function writeToLog(message, type = "prompt") {
    const msg = document.createElement("div");
    msg.classList.add("game-log-message", type);
    msg.textContent = message;
    gameLog.appendChild(msg);
    gameLog.scrollTop = gameLog.scrollHeight;
}





// Function to update the available exits list
function updateExitList() {
    const currentLocation = locations[player.location];
    exitList.innerHTML = "";
    for (const direction in currentLocation.exits) {
        const li = document.createElement("li");
        const clickableExit = document.createElement("span");
        clickableExit.textContent = `• Go ${direction}`;
        clickableExit.classList.add("cursor-pointer", "hover:underline", "text-blue-400");

        clickableExit.addEventListener("click", () => {
            handleCommand("go " + direction, writeToLog, displayCurrentLocation, updateExitList, updateInventoryList, updateHealthDisplay, toggleCombatButtons);
            commandInput.value = "";
        });

        li.appendChild(clickableExit);
        exitList.appendChild(li);
    }
}

// Function to update the player's inventory list
function updateInventoryList() {
    inventoryList.innerHTML = "";
    if (player.inventory.length > 0) {
        player.inventory.forEach(item => {
            const li = document.createElement("li");
            li.textContent = `• ${item}`;
            inventoryList.appendChild(li);
        });
    } else {
        const li = document.createElement("li");
        li.textContent = "Your inventory is empty.";
        inventoryList.appendChild(li);
    }
}

// Function to update the health bars
function updateHealthDisplay() {
    document.getElementById("player-level").textContent = `Level: ${player.level}`;
    document.getElementById("player-xp").textContent = `XP: ${player.xp}`;

    playerHealthEl.style.width = `${Math.max(0, player.health)}%`;
    playerHealthEl.textContent = `${Math.max(0, player.health)} HP`;

    if (player.isFighting && player.currentEnemy) {
        enemyHealthContainer.style.display = 'block';
        const enemyMaxHealth = locations[player.location].enemy.health;
        const enemyCurrentHealth = player.currentEnemy.health;
        enemyHealthEl.style.width = `${Math.max(0, (enemyCurrentHealth / enemyMaxHealth) * 100)}%`;
        enemyHealthEl.textContent = `${Math.max(0, enemyCurrentHealth)} HP`;
        document.getElementById("enemy-name").textContent = player.currentEnemy.name;
    } else {
        enemyHealthContainer.style.display = 'none';
    }
}

// Function to toggle between the regular "Go" and combat options
function toggleCombatButtons(isFighting) {
    const submitButton = document.getElementById("submit-button");
    const combatOptions = document.getElementById("combat-options");

    if (isFighting) {
        combatOptions.style.display = 'flex';
        submitButton.style.display = 'none';
    } else {
        combatOptions.style.display = 'none';
        submitButton.style.display = 'block';
    }
}

// Function to display the current location and check for enemies
function displayCurrentLocation() {
    const currentLocation = locations[player.location];
    writeToLog(`\n> ${currentLocation.description}`, "info");

    if (currentLocation.items.length > 0) {
        writeToLog(`\nYou see:`, "info");
        currentLocation.items.forEach(item => {
            writeToLog(`- ${item}`, "item");
        });
    }

    if (currentLocation.enemy) {
        player.isFighting = true;
        player.currentEnemy = { ...currentLocation.enemy, maxHealth: currentLocation.enemy.health };
        writeToLog(`A wild ${player.currentEnemy.name} appears! You must defeat it to continue.`, "error");
        toggleCombatButtons(true);
    } else {
        player.isFighting = false;
        player.currentEnemy = null;
        toggleCombatButtons(false);
    }

    updateExitList();
    updateInventoryList();
    updateHealthDisplay();
}

// Sets up all event listeners for the game UI.
function setupEventListeners() {
    submitButton.addEventListener("click", () => {
        const command = commandInput.value;
        if (command) {
            handleCommand(command, writeToLog, displayCurrentLocation, updateExitList, updateInventoryList, updateHealthDisplay, toggleCombatButtons);
            commandInput.value = "";
        }
    });

    attackButton.addEventListener("click", () => {
        handleCombatTurn("attack", player.currentEnemy, writeToLog, updateHealthDisplay, displayCurrentLocation, toggleCombatButtons, updateInventoryList, updateExitList);
        commandInput.value = "";
    });

    useItemButton.addEventListener("click", () => {
        handleCombatTurn("useItem", player.currentEnemy, writeToLog, updateHealthDisplay, displayCurrentLocation, toggleCombatButtons, updateInventoryList, updateExitList);
        commandInput.value = "";
    });

    fleeButton.addEventListener("click", () => {
        handleCombatTurn("flee", player.currentEnemy, writeToLog, updateHealthDisplay, displayCurrentLocation, toggleCombatButtons, updateInventoryList, updateExitList);
        commandInput.value = "";
    });

    commandInput.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
            if (player.isFighting) {
                attackButton.click();
            } else {
                submitButton.click();
            }
        }
    });
}

// Initialize the game on window load.
window.onload = () => {
    // Initialize DOM elements after the window has loaded
    gameLog = document.getElementById("game-log");
    commandInput = document.getElementById("command-input");
    submitButton = document.getElementById("submit-button");
    attackButton = document.getElementById("attack-btn");
    useItemButton = document.getElementById("use-item-btn");
    fleeButton = document.getElementById("flee-btn");
    exitList = document.getElementById("exit-list");
    inventoryList = document.getElementById("inventory-list");
    playerHealthEl = document.getElementById("player-health-bar");
    enemyHealthEl = document.getElementById("enemy-health-bar");
    enemyHealthContainer = document.getElementById("enemy-health-container");

    writeToLog("Welcome to 'The Lost Artifacts'!", "info");
    writeToLog("Type 'look' to see your surroundings. Commands: go [direction], take [item], use [item], inventory, attack.", "info");
    displayCurrentLocation();
    setupEventListeners();
};