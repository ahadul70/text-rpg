// This file defines all the locations in the game.
export const locations = {
    caveEntrance: {
        description: "You are at the entrance of a dark, mysterious cave. A cold breeze blows from within...",
        exits: { north: "darkCorridor", east: "bubblingSpring" },
        items: ["a faded map"],
        initial: true
    },
    darkCorridor: {
        description: "The air here is heavy and still. The only light comes from the cave entrance behind you. You hear a faint dripping sound. A fearsome orc blocks the path.",
        exits: { south: "caveEntrance", north: "treasureChamber" },
        items: ["a small key"],
        enemy: { name: "orc", health: 30 }
    },
    treasureChamber: {
        description: "After countless obstacles and fierce trials, you finally reach the grand chamber. There, Princess Sadia awaits — her eyes filled with relief and gratitude as you step forward, the hero who braved every danger to save her...",
        exits: { south: "darkCorridor" },
        items: ["an ancient scroll"]
    },
    bubblingSpring: {
        description: "A small, clear spring bubbles merrily here. The water looks pure and refreshing. A large spider is guarding the spring.",
        exits: { west: "caveEntrance" },
        items: ["a waterproof note"],
        enemy: { name: "large spider", health: 20 }
    },
    hiddenGrotto: {
        description: "You've discovered a hidden grotto! The air is surprisingly warm...",
        exits: { east: "caveEntrance" },
        items: ["a glowing orb"]
    }
};
