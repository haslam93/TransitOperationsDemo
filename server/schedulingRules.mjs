export function parseTimeToMinutes(value) {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
}

export function minutesBetween(startTime, endTime) {
  const start = parseTimeToMinutes(startTime);
  const end = parseTimeToMinutes(endTime);
  return end >= start ? end - start : end + 24 * 60 - start;
}

export function hasQualification(operator, trip) {
  return operator.qualifications.includes(trip.requiredQualification);
}

export function restHoursSinceShift(operator, trip) {
  const previousEnd = parseTimeToMinutes(operator.shiftEnd);
  const tripStart = parseTimeToMinutes(trip.startTime);
  const minutes = tripStart >= previousEnd ? tripStart - previousEnd : tripStart + 24 * 60 - previousEnd;
  return minutes / 60;
}

export function projectedDailyHours(operator, trip) {
  return operator.hoursToday + minutesBetween(trip.startTime, trip.endTime) / 60;
}

export function scoreReplacement(operator, trip) {
  if (!hasQualification(operator, trip)) {
    return -1;
  }

  let score = 100;

  if (operator.status !== "Available") {
    score -= 35;
  }

  if (restHoursSinceShift(operator, trip) < 10) {
    score -= 25;
  }

  if (projectedDailyHours(operator, trip) > 10) {
    score -= 25;
  }

  score -= Math.round(operator.overtimeRisk * 20);

  return Math.max(score, 0);
}

export function rankReplacementOperators(operators, trip) {
  return operators
    .map((operator) => ({
      ...operator,
      projectedHours: Number(projectedDailyHours(operator, trip).toFixed(1)),
      restHours: Number(restHoursSinceShift(operator, trip).toFixed(1)),
      score: scoreReplacement(operator, trip)
    }))
    .filter((operator) => operator.score >= 0)
    .sort((left, right) => right.score - left.score)
    .slice(0, 5);
}