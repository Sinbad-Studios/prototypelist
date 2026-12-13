var EndCard = { show: function(kind, options) {
  TidySource.showRoomResult(kind, options);
}, scheduleStore: function() {
} };
window.showEndCard = EndCard.show;
window.win = function() {
  EndCard.show("win");
};
window.fail = function() {
  EndCard.show("fail");
};
