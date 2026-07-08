let currentMusic = null;
let musicVolume = 0.5;
let sfxVolume = 0.5;
let isMusicStarted = false;

const SoundManager = {
    playTheme: function() {
        this.playMusic('sound/theme.mp3');
    },

    playBossTheme: function() {
        this.playMusic('sound/boss.mpeg');
    },

    playMusic: function(src) {
        if (currentMusic && currentMusic.src.includes(src)) return;

        if (currentMusic) {
            currentMusic.pause();
        }

        currentMusic = new Audio(src);
        currentMusic.loop = true;
        currentMusic.volume = musicVolume;

        if (isMusicStarted) {
            currentMusic.play().catch(e => console.log("Audio play blocked", e));
        }
    },

    startMusic: function() {
        if (!isMusicStarted) {
            isMusicStarted = true;
            if (currentMusic) {
                currentMusic.play().catch(e => console.log("Audio play blocked", e));
            } else {
                this.playTheme();
            }
        }
    },

    setMusicVolume: function(val) {
        musicVolume = val;
        if (currentMusic) currentMusic.volume = musicVolume;
    },

    setSfxVolume: function(val) {
        sfxVolume = val;
    },

    getMusicVolume: function() { return musicVolume; },
    getSfxVolume: function() { return sfxVolume; },

    // SFX Methods
    playSound: function(src) {
        let audio = new Audio(src);
        audio.volume = sfxVolume;
        audio.play().catch(e => console.log("SFX play blocked", e));
    },

    playClick: function() {
        this.playSound('sound/click.mp3');
    },

    playDraw: function() {
        this.playSound('sound/draw.mp3');
    },

    playBuy: function() {
        this.playSound('sound/buy.mp3');
    },

    playSacrifice: function() {
        this.playSound('sound/sacrifice.mp3');
    },

    playHit: function() {
        this.playSound('sound/hit.mp3');
    }
};

// Start music on first click
window.addEventListener('mousedown', (e) => {
    SoundManager.startMusic();
    
    // Play click sound if a button or card was clicked
    if (e.target.closest('.btn') || e.target.closest('.hand-card') || e.target.closest('.interactive-element')) {
        SoundManager.playClick();
    }
});
