/** The names of a user, as `PUT /users/me` of the APIs takes them */
export interface ProfileNames {
  first_name: string
  last_name: string
}

/** The initials of a user, for the circle of the profile ("?" without a name) */
export function profileInitials(firstName: string, lastName: string): string {
  const initials = `${firstName.trim().charAt(0)}${lastName.trim().charAt(0)}`
  return initials.toUpperCase() || '?'
}

/** The names without the spaces around them */
export function trimNames(names: ProfileNames): ProfileNames {
  return { first_name: names.first_name.trim(), last_name: names.last_name.trim() }
}
