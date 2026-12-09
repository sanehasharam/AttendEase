export function getAttendanceAlertCategory(percentage, threshold = 75, warningRange = 5) {
  if (percentage < threshold) return 'below'
  if (percentage < threshold + warningRange) return 'approaching'
  return 'safe'
}

export function getAttendanceAlertTransitions(previousStates, currentStates) {
  return Object.entries(currentStates).flatMap(([subjectId, current]) => {
    const previous = previousStates[subjectId]
    if (
      previous?.category === current.category ||
      !['below', 'approaching'].includes(current.category)
    ) {
      return []
    }
    return [{ subjectId, ...current }]
  })
}

export function isBrowserNotificationStateMap(value) {
  return Boolean(
    value &&
    typeof value === 'object' &&
    !Array.isArray(value) &&
    Object.values(value).every((subjects) => (
      subjects &&
      typeof subjects === 'object' &&
      !Array.isArray(subjects) &&
      Object.values(subjects).every((state) => (
        state && ['none', 'below', 'approaching', 'safe'].includes(state.category)
      ))
    )),
  )
}
