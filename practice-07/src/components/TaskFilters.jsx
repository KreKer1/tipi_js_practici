const choices = [['', 'Все'], ['false', 'В работе'], ['true', 'Завершенные']];
const empty = { q: '', completed: '', priority: '', categoryId: '' };

export default function TaskFilters({ filters, categories, onChange }) {
  const update = (name, value) => onChange({ ...filters, [name]: value });
  return <section aria-label="Фильтры">
    <h2>Фильтры</h2>
    <div aria-label="Статус">
      {choices.map(([value, label]) => <button key={value} type="button"
        aria-pressed={filters.completed === value}
        onClick={() => update('completed', value)}>{label}</button>)}
    </div>
    <label>Поиск <input value={filters.q} onChange={e => update('q', e.target.value)} /></label>
    <label>Приоритет <select value={filters.priority} onChange={e => update('priority', e.target.value)}>
      <option value="">Любой</option><option value="low">Низкий</option>
      <option value="medium">Средний</option><option value="high">Высокий</option>
    </select></label>
    <label>Категория <select value={filters.categoryId} onChange={e => update('categoryId', e.target.value)}>
      <option value="">Любая</option>
      {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
    </select></label>
    <button onClick={() => onChange(empty)}>Сбросить фильтры</button>
  </section>;
}
