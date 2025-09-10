// This file manages the player's state.
export let player = {
    location: "caveEntrance",
    inventory: [],
    health: 100,
    isFighting: false,
    currentEnemy: null,
};

// Optional function to reset the player's state.
export function resetPlayer() {
    player.location = "caveEntrance";
    player.inventory = [];
    player.health = 100;
    player.isFighting = false;
    player.currentEnemy = null;
}
