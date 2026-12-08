export function groupLabel(group) {
  return {
    age: 'Age groups',
    main: 'Main categories',
    collection: 'Special collections',
  }[group] || group;
}

export function titleCase(value = '') {
  return String(value)
    .replace(/[-_]/g, ' ')
    .replace(/\b\w/g, (char) => char.toUpperCase());
}
