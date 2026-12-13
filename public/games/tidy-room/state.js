var TidyRound = new TidySource.RoomRound({
  firstInteraction: function() {
    var title = document.getElementById("game-title");
    if (!title) return;
    var landscape = window.innerWidth > window.innerHeight;
    title.style.animation = "none";
    if (!landscape && title.dataset.portraitTransform) title.style.transform = title.dataset.portraitTransform;
    else if (landscape) title.style.transform = "none";
  },
  playWrong: function() {
    Sound.play("wrong");
  },
  feedback: function(strength, duration) {
    UI.failFeedback(strength, duration);
  },
  result: function(kind) {
    EndCard.show(kind);
  },
  schedule: function(callback, delay) {
    return setTimeout(callback, delay);
  },
  cancel: function(token) {
    clearTimeout(token);
  }
});
var GameState = {
  get score() {
    return TidyRound.score;
  },
  set score(value) {
    TidyRound.score = value;
  },
  get wrongCount() {
    return TidyRound.wrongCount;
  },
  set wrongCount(value) {
    TidyRound.wrongCount = value;
  },
  get isOver() {
    return TidyRound.isOver;
  },
  set isOver(value) {
    TidyRound.isOver = value;
  },
  get firstInteracted() {
    return TidyRound.firstInteracted;
  },
  set firstInteracted(value) {
    TidyRound.firstInteracted = value;
  },
  get _started() {
    return TidyRound.started;
  },
  set _started(value) {
    TidyRound.started = value;
  },
  init: function() {
    TidyRound.init();
  },
  onFirstInteraction: function() {
    TidyRound.onFirstInteraction();
  },
  onCorrect: function() {
    TidyRound.onCorrect();
  },
  onWrong: function() {
    TidyRound.onWrong();
  },
  win: function() {
    TidyRound.win();
  },
  fail: function() {
    TidyRound.fail();
  },
  checkScore: function(target, callback) {
    return TidyRound.checkScore(target, callback);
  }
};
