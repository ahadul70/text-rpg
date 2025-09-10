// This file describes the items and their usage functions.
export const items = {
    "a faded map": {
        description: "An old, worn map with faint markings.",
        use: (player, locations, writeToLog, updateExitList) => {
            if (!locations.caveEntrance.exits.west) {
                locations.caveEntrance.exits.west = "hiddenGrotto";
                writeToLog("You unfold the map. A glowing symbol reveals a secret path to the west!", "info");
                updateExitList();
            } else {
                writeToLog("You already used the map. The secret path is open.", "info");
            }
        }
    },
    "a small key": {
        description: "A small brass key, slightly tarnished.",
        use: (player, locations, writeToLog) => {
            if (player.location === "treasureChamber") {
                writeToLog("You insert the small key into the chest. It clicks open, revealing hidden riches!", "info");
            } else {
                writeToLog("The key doesn’t seem to fit anything here.", "error");
            }
        }
    },
    "a waterproof note": {
        description: "A note written on waterproof paper. The text is smudged but readable: 'Seek the glowing orb...'",
        use: (player, locations, writeToLog) => {
            writeToLog("The note reads: 'Seek the glowing orb hidden in the grotto.'", "info");
        }
    },
    "a glowing orb": {
        description: "A faintly glowing orb that hums with power.",
        use: (player, locations, writeToLog) => {
            writeToLog("The orb pulses warmly in your hand. You feel a surge of energy.", "info");
            player.health = Math.min(player.health + 20, 100);
        }
    },
    "an ancient scroll": {
        description: "A scroll with mysterious runes. They shimmer faintly.",
        use: (player, locations, writeToLog) => {
            writeToLog("The scroll whispers secrets of forgotten times. You feel wiser.", "info");
        }
    },
    "a potion": {
        description: "A small bottle containing a glowing red liquid.",
        use: (player, locations, writeToLog, updateInventoryList) => {
            writeToLog("You drink the potion. Your wounds begin to heal.", "info");
            player.health = Math.min(player.health + 30, 100);
            const potionIndex = player.inventory.indexOf("a potion");
            if (potionIndex > -1) {
                player.inventory.splice(potionIndex, 1);
            }
            updateInventoryList();
        }
    }
};