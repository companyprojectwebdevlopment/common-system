exports.calculateMinutes = (start, end) => {
  const diff = new Date(end) - new Date(start);
  return Math.floor(diff / 60000); // minutes
};