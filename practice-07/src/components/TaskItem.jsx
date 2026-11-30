export default function TaskItem({ task, category, onEdit, onToggle, onDelete }) {
  return <li data-completed={task.completed}>
    <strong>{task.title}</strong>
    <p>{task.completed ? 'Завершена' : 'В работе'} · {category} · {task.priority}</p>
    <button onClick={() => onEdit(task.id)}>Изменить</button>
    <button onClick={() => onToggle(task.id)}>{task.completed ? 'Вернуть в работу' : 'Завершить'}</button>
    <button onClick={() => onDelete(task.id)}>Удалить</button>
  </li>;
}
