// This file contains the main game logic and command handling.
import { player } from './player.js';
import { locations } from './locations.js';
import { items } from './items.js';

export function handleCommand(command, writeToLog, displayCurrentLocation, updateExitList, updateInventoryList, updateHealthDisplay, toggleCombatButtons) {
    command = command.trim().toLowerCase();
    writeToLog(`\n> ${command}`, "prompt");

    const parts = command.split(' ');
    const verb = parts[0];
    const noun = parts.slice(1).join(' ');

    if (verb === "") {
        writeToLog("Please enter a command.", "error");
        return;
    }

    if (player.isFighting && (verb === "go" || verb === "take" || verb === "use")) {
        writeToLog("You can't do that while you're fighting!", "error");
        return;
    }

    switch (verb) {
        case "look":
            if (noun === "") {
                displayCurrentLocation();
            } else {
                writeToLog("I'm not sure what you want to look at.", "error");
            }
            break;

        case "go":
            const exit = locations[player.location].exits[noun];
            if (exit) {
                player.location = exit;
                writeToLog(`You go ${noun}.`, "info");
                displayCurrentLocation();
            } else {
                writeToLog("You can't go that way.", "error");
            }
            break;

        case "take":
            const currentLocation = locations[player.location];
            const itemIndex = currentLocation.items.indexOf(noun);
            if (itemIndex > -1) {
                const item = currentLocation.items.splice(itemIndex, 1)[0];
                player.inventory.push(item);
                writeToLog(`You take the ${item}.`, "info");
                updateInventoryList();
            } else {
                writeToLog("There is no such item here.", "error");
            }
            break;

        case "use":
            if (player.inventory.includes(noun)) {
                if (items[noun] && typeof items[noun].use === "function") {
                    items[noun].use(player, locations, writeToLog, updateExitList, updateInventoryList);
                    updateHealthDisplay();
                } else {
                    writeToLog(`You can't seem to use the ${noun} here.`, "error");
                }
            } else {
                writeToLog(`You don't have a ${noun} in your inventory.`, "error");
            }
            break;

        case "inventory":
            writeToLog("Your inventory is now displayed on the side panel.", "info");
            break;

        case "attack":
            if (player.isFighting) {
                handleCombat(writeToLog, updateHealthDisplay, displayCurrentLocation, toggleCombatButtons);
            } else {
                writeToLog("There is nothing to attack here.", "error");
            }
            break;

        default:
            writeToLog("I don't understand that command. Available commands: look, go [direction], take [item], use [item], inventory, attack.", "error");
            break;
    }
}

// Combat Logic
function handleCombat(writeToLog, updateHealthDisplay, displayCurrentLocation, toggleCombatButtons) {
    const enemy = player.currentEnemy;

    const playerDamage = Math.floor(Math.random() * 15) + 5;
    enemy.health -= playerDamage;
    writeToLog(`You attack the ${enemy.name} and deal ${playerDamage} damage!`, "info");

    if (enemy.health <= 0) {
        writeToLog(`You have defeated the ${enemy.name}!`, "info");
        player.isFighting = false;
        locations[player.location].enemy = null;
        player.currentEnemy = null;
        updateHealthDisplay();
        toggleCombatButtons(false);
        displayCurrentLocation();
        return;
    }

    const enemyDamage = Math.floor(Math.random() * 10) + 3;
    player.health -= enemyDamage;
    writeToLog(`The ${enemy.name} attacks you back, dealing ${enemyDamage} damage.`, "error");

    if (player.health <= 0) {
        writeToLog("You have been defeated! The cave becomes your final resting place.", "error");
        toggleCombatButtons(false);
    }
    updateHealthDisplay();
}
