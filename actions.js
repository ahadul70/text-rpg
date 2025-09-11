// This file contains the main game logic and command handling.
import { player } from './player.js';
import { locations } from './locations.js';
import { items } from './items.js';

export function handleCommand(
    command,
    writeToLog,
    displayCurrentLocation,
    updateExitList,
    updateInventoryList,
    updateHealthDisplay,
    toggleCombatUI
) {
    command = command.trim().toLowerCase();
    writeToLog(`\n> ${command}`, "prompt");

    const parts = command.split(' ');
    const verb = parts[0];
    const noun = parts.slice(1).join(' ');

    if (verb === "") {
        writeToLog("Please enter a command.", "error");
        return;
    }

    if (player.isFighting && (verb === "go" || verb === "take")) {
        writeToLog("You can't do that while you're fighting!", "error");
        return;
    }

    switch (verb) {
        case "look":
            noun === "" ? displayCurrentLocation() : writeToLog("I'm not sure what you want to look at.", "error");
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
                    if (player.isFighting) {
                        handleCombatTurn(
                            { type: "useItem", item: noun },
                            player.currentEnemy,
                            writeToLog,
                            updateHealthDisplay,
                            displayCurrentLocation,
                            toggleCombatUI,
                            updateInventoryList,
                            updateExitList
                        );
                    } else {
                        items[noun].use(player, locations, writeToLog, updateExitList, updateInventoryList);
                        updateHealthDisplay();
                    }
                } else {
                    writeToLog(`You can't seem to use the ${noun} here.`, "error");
                }
            } else {
                writeToLog(`You don't have a ${noun} in your inventory.`, "error");
            }
            break;

        case "inventory":
            writeToLog("Your inventory is displayed on the side panel.", "info");
            break;

        case "attack":
            if (player.isFighting) {
                handleCombatTurn(
                    { type: "attack" },
                    player.currentEnemy,
                    writeToLog,
                    updateHealthDisplay,
                    displayCurrentLocation,
                    toggleCombatUI,
                    updateInventoryList,
                    updateExitList
                );
            } else {
                writeToLog("There is nothing to attack here.", "error");
            }
            break;

        case "flee":
            if (player.isFighting) {
                handleCombatTurn(
                    { type: "flee" },
                    player.currentEnemy,
                    writeToLog,
                    updateHealthDisplay,
                    displayCurrentLocation,
                    toggleCombatUI,
                    updateInventoryList,
                    updateExitList
                );
            } else {
                writeToLog("There is nothing to flee from.", "error");
            }
            break;
    }
}

export function handleCombatTurn(
    action,
    enemy,
    writeToLog,
    updateHealthDisplay,
    displayCurrentLocation,
    toggleCombatUI,
    updateInventoryList,
    updateExitList
) {
    if (!enemy || !player.isFighting) return;

    switch (action.type || action) {
        case "attack":
            const playerDamage = Math.max(0, player.attackPower - (enemy.defense || 0) + Math.floor(Math.random() * 5));
            enemy.health -= playerDamage;
            writeToLog(`You strike the ${enemy.name} for ${playerDamage} damage!`, "info");

            if (enemy.health <= 0) {
                winCombat(enemy, writeToLog, updateHealthDisplay, displayCurrentLocation, toggleCombatUI, updateExitList);
                return;
            }

            enemyTurn(enemy, writeToLog, updateHealthDisplay);
            break;

        case "flee":
            if (Math.random() < 0.5) {
                writeToLog("You successfully fled!", "info");
                player.isFighting = false;
                toggleCombatUI(false);
                displayCurrentLocation();
            } else {
                writeToLog("You failed to escape!", "error");
                enemyTurn(enemy, writeToLog, updateHealthDisplay);
            }
            break;

        case "useItem": {
            const itemName = action.item;
            if (items[itemName] && typeof items[itemName].use === "function") {
                items[itemName].use(player, locations, writeToLog, updateExitList, updateInventoryList);
                writeToLog(`You used ${itemName}.`, "info");

                if (enemy.health > 0) {
                    enemyTurn(enemy, writeToLog, updateHealthDisplay);
                }
            } else {
                writeToLog("That item can't be used right now.", "error");
            }
            break;
        }
    }

    updateHealthDisplay();
}

export function enemyTurn(enemy, writeToLog, updateHealthDisplay) {
    const enemyDamage = Math.max(0, (enemy.attackPower || 5) - player.defense + Math.floor(Math.random() * 3));
    player.health -= enemyDamage;
    writeToLog(`${enemy.name} attacks you for ${enemyDamage} damage!`, "error");

    if (player.health <= 0) {
        writeToLog("💀 You have been defeated!", "error");
        player.isFighting = false;
    }
    updateHealthDisplay();
}

export function winCombat(enemy, writeToLog, updateHealthDisplay, displayCurrentLocation, toggleCombatUI, updateExitList) {
    writeToLog(`🎉 You defeated the ${enemy.name}!`, "info");
    player.isFighting = false;
    player.xp += enemy.xp || 10;
    checkLevelUp(writeToLog);
    locations[player.location].enemy = null;
    player.currentEnemy = null;
    updateHealthDisplay();
    toggleCombatUI(false);
    displayCurrentLocation();
}

export function checkLevelUp(writeToLog) {
    const xpToLevel = player.level * 50;
    if (player.xp >= xpToLevel) {
        player.level++;
        player.maxHealth += 20;
        player.health = player.maxHealth;
        player.attackPower += 5;
        player.defense += 1;
        player.xp -= xpToLevel;
        writeToLog(`✨ You leveled up! Now level ${player.level}. Stats increased.`, "info");
    }
}
