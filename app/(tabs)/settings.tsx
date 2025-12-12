import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { createSettingsStyles } from "../../assets/styles/settings.styles";
import DangerZone from "../../components/DangerZone";
import Preferences from "../../components/Preferences";
import ProgressStats from "../../components/ProgressStats";
import useTheme from "../../hooks/useTheme";

import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

interface TodoItem {
  _id: string;
  text: string;
  completed: boolean;
  _creationTime: number;
}

interface SettingsScreenProps {
  todos?: TodoItem[];
  onClearAll?: () => void;
}

export default function SettingsScreen({ todos = [], onClearAll = () => {} }: SettingsScreenProps) {
  const { colors } = useTheme();
  const settingsStyles = createSettingsStyles(colors);

  // Calculate the todo stats if todos are provided
  const totalTodos = todos?.length || 0;
  const completedTodos = todos?.filter(todo => todo.completed).length || 0;
  const activeTodos = totalTodos - completedTodos;

  return (
    <LinearGradient colors={colors.gradients.background} style={settingsStyles.container}>
      <SafeAreaView style={settingsStyles.safeArea}>
        {/* HEADER */}
        <View style={settingsStyles.header}>
          <View style={settingsStyles.titleContainer}>
            <LinearGradient colors={colors.gradients.primary} style={settingsStyles.iconContainer}>
              <Ionicons name="settings" size={28} color="#ffffff" />
            </LinearGradient>
            <Text style={settingsStyles.title}>Settings</Text>
          </View>
        </View>

        <ScrollView
          style={settingsStyles.scrollView}
          contentContainerStyle={settingsStyles.content}
          showsVerticalScrollIndicator={false}
        >
          {todos && todos.length > 0 ? (
            <ProgressStats 
              totalTodos={totalTodos}
              completedTodos={completedTodos}
              activeTodos={activeTodos}
            />
          ) : (
            <>
              <Preferences />
              <DangerZone onClearAll={onClearAll} />
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </LinearGradient>
  );
}