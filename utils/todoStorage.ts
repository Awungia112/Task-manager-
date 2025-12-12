import AsyncStorage from "@react-native-async-storage/async-storage";

export type Todo = {
  _id: string;
  text: string;
  completed: boolean;
  _creationTime: number;
};

export const loadTodos = async (): Promise<Todo[]> => {
  try {
    const savedTodos = await AsyncStorage.getItem('todos');
    return savedTodos ? JSON.parse(savedTodos) : [];
  } catch (error) {
    console.error('Failed to load todos', error);
    return [];
  }
};

export const saveTodos = async (todos: Todo[]): Promise<void> => {
  try {
    await AsyncStorage.setItem('todos', JSON.stringify(todos));
  } catch (error) {
    console.error('Failed to save todos', error);
  }
};

export const clearAllTodos = async (): Promise<{ deletedCount: number }> => {
  try {
    const todos = await loadTodos();
    await AsyncStorage.removeItem('todos');
    return { deletedCount: todos.length };
  } catch (error) {
    console.error('Failed to clear todos', error);
    throw error;
  }
};
