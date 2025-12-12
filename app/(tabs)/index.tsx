import useTheme from "@/hooks/useTheme";
import { Ionicons } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Crypto from 'expo-crypto';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from "react";
import { Alert, FlatList, StatusBar, Text, TextInput, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { createHomeStyles } from "../../assets/styles/home.styles";
import EmptyState from "../../components/EmptyState";
import Header from "../../components/Header";
import TodoInput from "../../components/TodoInput";

type Todo = {
  _id: string;
  text: string;
  completed: boolean;
  _creationTime: number;
};

export default function Index() {
  const { colors } = useTheme();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState("");
  const [todos, setTodos] = useState<Todo[]>([]);
  const homeStyles = createHomeStyles(colors);

  // Load todos from local storage on mount
  useEffect(() => {
    const loadTodos = async () => {
      try {
        const savedTodos = await AsyncStorage.getItem('todos');
        if (savedTodos) {
          setTodos(JSON.parse(savedTodos));
        }
      } catch (error) {
        console.error('Failed to load todos', error);
      }
    };
    loadTodos();
  }, []);

  // Save todos to local storage whenever they change
  useEffect(() => {
    const saveTodos = async () => {
      try {
        await AsyncStorage.setItem('todos', JSON.stringify(todos));
      } catch (error) {
        console.error('Failed to save todos', error);
      }
    };
    saveTodos();
  }, [todos]);

  const handleAddTodo = (text: string) => {
    const newTodo: Todo = {
      _id: Crypto.randomUUID(),
      text,
      completed: false,
      _creationTime: Date.now(),
    };
    setTodos([...todos, newTodo]);
  };

  const handleToggleTodo = (id: string) => {
    setTodos(todos.map(todo => 
      todo._id === id ? { ...todo, completed: !todo.completed } : todo
    ));
  };

  const handleDeleteTodo = async (id: string) => {
    console.log('Attempting to delete todo with ID:', id);
    try {
      // Update the state first for immediate UI feedback
      setTodos(currentTodos => {
        console.log('Current todos before deletion:', currentTodos);
        const updatedTodos = currentTodos.filter(todo => {
          console.log(`Checking todo: ${todo._id} (type: ${typeof todo._id}) vs ${id} (type: ${typeof id})`);
          return todo._id !== id;
        });
        
        console.log('Todos after filtering:', updatedTodos);
        
        // Save to AsyncStorage
        AsyncStorage.setItem('todos', JSON.stringify(updatedTodos))
          .then(() => console.log('Successfully saved todos after deletion'))
          .catch(err => console.error('Error saving todos:', err));
          
        return updatedTodos;
      });
    } catch (error) {
      console.error('Error in handleDeleteTodo:', error);
      Alert.alert("Error", "Failed to delete the todo. Please try again.");
    }
  };

  // Removed confirmDeleteTodo function since we're handling deletion directly

  const handleClearAllTodos = () => {
    setTodos([]);
  };

  const handleEditTodo = (todo: Todo) => {
    setEditText(todo.text);
    setEditingId(todo._id);
  };

  const handleSaveEdit = () => {
    if (editingId) {
      setTodos(todos.map(todo => 
        todo._id === editingId ? { ...todo, text: editText.trim() } : todo
      ));
      setEditingId(null);
      setEditText("");
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditText("");
  };

  const renderTodoItem = ({ item }: { item: Todo }) => {
    const isEditing = editingId === item._id;
    return (
      <View style={homeStyles.todoItemWrapper}>
        <LinearGradient
          colors={colors.gradients.surface}
          style={homeStyles.todoItem}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
        >
          <TouchableOpacity
            style={homeStyles.checkbox}
            activeOpacity={0.7}
            onPress={() => handleToggleTodo(item._id)}
          >
            <LinearGradient
              colors={item.completed ? colors.gradients.success : colors.gradients.muted}
              style={[
                homeStyles.checkboxInner,
                item.completed && homeStyles.checkboxCompleted,
              ]}
            >
            </LinearGradient>
          </TouchableOpacity>

          {isEditing ? (
            <View style={homeStyles.editContainer}>
              <TextInput
                style={homeStyles.editInput}
                value={editText}
                onChangeText={setEditText}
                autoFocus
                multiline
                placeholder="Edit your todo..."
                placeholderTextColor={colors.textMuted}
              />
              <View style={homeStyles.editButtons}>
                <TouchableOpacity onPress={handleSaveEdit} activeOpacity={0.8}>
                  <LinearGradient colors={colors.gradients.success} style={homeStyles.editButton}>
                    <Ionicons name="checkmark" size={16} color="#fff" />
                    <Text style={homeStyles.editButtonText}>Save</Text>
                  </LinearGradient>
                </TouchableOpacity>

                <TouchableOpacity onPress={handleCancelEdit} activeOpacity={0.8}>
                  <LinearGradient colors={colors.gradients.muted} style={homeStyles.editButton}>
                    <Ionicons name="close" size={16} color="#fff" />
                    <Text style={homeStyles.editButtonText}>Cancel</Text>
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View style={homeStyles.todoTextContainer}>
              <Text
                style={[
                  homeStyles.todoText,
                  item.completed && {
                    textDecorationLine: "line-through",
                    color: colors.textMuted,
                    opacity: 0.6,
                  },
                ]}
                numberOfLines={2}
              >
                {item.text}
              </Text>

              <View style={homeStyles.todoActions}>
                <TouchableOpacity onPress={() => handleEditTodo(item)} activeOpacity={0.8}>
                  <LinearGradient colors={colors.gradients.warning} style={homeStyles.actionButton}>
                    <Ionicons name="pencil" size={14} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>
                <TouchableOpacity 
                  onPress={() => handleDeleteTodo(item._id)} 
                  activeOpacity={0.8}
                >
                  <LinearGradient colors={colors.gradients.danger} style={homeStyles.actionButton}>
                    <Ionicons name="trash" size={14} color="#fff" />
                  </LinearGradient>
                </TouchableOpacity>
              </View>
            </View>
          )}
        </LinearGradient>
      </View>
    );
  };

  // Calculate counts before the return statement
  const completedCount = todos.filter(todo => todo.completed).length;
  const totalCount = todos.length;

  return (
    <LinearGradient colors={colors.gradients.background} style={homeStyles.container}>
      <StatusBar barStyle={colors.statusBarStyle} />
      <SafeAreaView style={homeStyles.safeArea}>
        <Header 
          completedCount={completedCount}
          totalCount={totalCount}
        />
        <FlatList
          data={todos}
          renderItem={renderTodoItem}
          keyExtractor={(item) => item._id}
          ListEmptyComponent={<EmptyState />}
        />
        <TodoInput onAddTodo={handleAddTodo} />
      </SafeAreaView>
    </LinearGradient>
  );
}