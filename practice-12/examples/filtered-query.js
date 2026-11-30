import { buildListTasksQuery } from '../src/query-builders.js';

const filters = { completed: false };
const query = buildListTasksQuery(filters);
console.log('filters =', JSON.stringify(filters));
console.log(query.text);
console.log('values =', JSON.stringify(query.values));
