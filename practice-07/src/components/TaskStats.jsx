export default function TaskStats({ stats }) {
  return <p>Всего: {stats.total} · Завершено: {stats.completed} · В работе: {stats.active}</p>;
}
