/** The answer options a question offers, as [{ key: 'A', text }]. */
export const getOptions = (question) =>
  ['A', 'B', 'C', 'D']
    .map((key) => ({ key, text: question[`Option${key}`] }))
    .filter(({ text }) => text !== null && text !== '');
