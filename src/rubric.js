// Rubric builder logic for GradeLens
export const createRubric = (title, criteria = []) => {
  // Resolves Issue #2: Dynamic rubric creation scaffold
  const totalPoints = criteria.reduce((sum, item) => sum + item.points, 0);
  return {
    title,
    criteria,
    totalPoints,
    createdAt: new Date().toISOString()
  };
};