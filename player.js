// This file manages the player's state.
export let player = {
    location: "caveEntrance",
    inventory: [],
    health: 100,
    maxHealth: 100,
    isFighting: false,
    currentEnemy: null,
    level: 1,
    xp: 0,
    attackPower: 10,
    defense: 2,
};

export function resetPlayer() {
    player.location = "caveEntrance";
    player.inventory = [];
    player.health = 100;
    player.maxHealth = 100;
    player.isFighting = false;
    player.currentEnemy = null;
    player.level = 1;
    player.xp = 0;
    player.attackPower = 10;
    player.defense = 2;
}
