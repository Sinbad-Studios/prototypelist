var Sound = window.TidySource.createRoomAudio();
window.playSFX = (name, loop, volume) => Sound.play(name, loop, volume);
