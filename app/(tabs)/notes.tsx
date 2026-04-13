import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {
  StickyNote,
  Plus,
  Trash2,
  Edit2,
  Check,
  X,
} from "lucide-react-native";
import { AppBackground } from "@/components/app-background";
import { resolveUtilityTheme, type UtilityPalette } from "@/constants/theme";
import { useColorScheme } from "@/hooks/use-color-scheme";

interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  colorIndex: number;
}

export function Notes() {
  const colorScheme = useColorScheme();
  const theme = resolveUtilityTheme(colorScheme);
  const styles = useMemo(() => createStyles(theme), [theme]);
  const noteColors = useMemo(
    () => [
      { bg: theme.accentSoft, border: theme.accent },
      { bg: "rgba(16, 185, 129, 0.15)", border: theme.success },
      { bg: "rgba(244, 114, 182, 0.16)", border: "#f472b6" },
      { bg: "rgba(245, 158, 11, 0.16)", border: theme.warning },
    ],
    [theme]
  );

  const [notes, setNotes] = useState<Note[]>([
    {
      id: "1",
      title: "Welcome to Notes",
      content: "Start creating notes to organize your thoughts and ideas.",
      createdAt: new Date(),
      colorIndex: 0,
    },
  ]);
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editContent, setEditContent] = useState("");

  const addNote = () => {
    if (!newTitle.trim() && !newContent.trim()) return;
    const note: Note = {
      id: Date.now().toString(),
      title: newTitle || "Untitled",
      content: newContent,
      createdAt: new Date(),
      colorIndex: Math.floor(Math.random() * noteColors.length),
    };
    setNotes((prev) => [note, ...prev]);
    setNewTitle("");
    setNewContent("");
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => prev.filter((n) => n.id !== id));
  };

  const startEdit = (note: Note) => {
    setEditingId(note.id);
    setEditTitle(note.title);
    setEditContent(note.content);
  };

  const saveEdit = () => {
    if (!editingId) return;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === editingId
          ? { ...n, title: editTitle || "Untitled", content: editContent }
          : n
      )
    );
    setEditingId(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditTitle("");
    setEditContent("");
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <AppBackground>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
            {/* Header */}
            <View style={styles.header}>
              <View style={styles.backdropOrbA} />
              <View style={styles.backdropOrbB} />
              <Text style={styles.title}>Quick Notes</Text>
              <Text style={styles.subtitle}>Capture tasks, reminders, and ideas instantly</Text>
            </View>

          {/* New Note Input */}
          <View style={styles.card}>
            <View style={styles.cardHeader}>
              <View style={styles.cardIcon}>
                <Plus size={20} color={theme.accent} />
              </View>
              <Text style={styles.cardTitle}>New Note</Text>
            </View>
            <TextInput
              style={styles.input}
              placeholder="Note title..."
              placeholderTextColor={theme.textMuted}
              value={newTitle}
              onChangeText={setNewTitle}
            />
            <TextInput
              style={[styles.input, styles.textarea]}
              placeholder="Write your note here..."
              placeholderTextColor={theme.textMuted}
              value={newContent}
              onChangeText={setNewContent}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
            />
            <TouchableOpacity style={styles.addButton} onPress={addNote} activeOpacity={0.8}>
              <Plus size={16} color="#fff" />
              <Text style={styles.addButtonText}>Add Note</Text>
            </TouchableOpacity>
          </View>

          {/* Notes Grid */}
            {notes.length === 0 ? (
              <View style={styles.emptyState}>
                <StickyNote size={48} color={theme.textMuted} />
                <Text style={styles.emptyTitle}>No notes yet</Text>
                <Text style={styles.emptySubtitle}>Create your first note above</Text>
              </View>
            ) : (
              <View style={styles.notesGrid}>
                {notes.map((note) => {
                  const color = noteColors[note.colorIndex];
                  const isEditing = editingId === note.id;
                  return (
                    <View
                      key={note.id}
                      style={[styles.noteCard, { backgroundColor: color.bg, borderColor: color.border }]}
                    >
                    {/* Note Header */}
                    <View style={styles.noteHeader}>
                      {isEditing ? (
                        <TextInput
                          style={[styles.input, styles.editInput]}
                          value={editTitle}
                          onChangeText={setEditTitle}
                          autoFocus
                        />
                      ) : (
                        <View style={styles.noteTitleRow}>
                          <StickyNote size={14} color={color.border} />
                          <Text style={styles.noteTitle} numberOfLines={1}>{note.title}</Text>
                        </View>
                      )}
                      <View style={styles.noteActions}>
                        {isEditing ? (
                          <>
                            <TouchableOpacity onPress={saveEdit} style={styles.iconBtn}>
                              <Check size={16} color="#22c55e" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={cancelEdit} style={styles.iconBtn}>
                              <X size={16} color="#f43f5e" />
                            </TouchableOpacity>
                          </>
                        ) : (
                          <>
                            <TouchableOpacity onPress={() => startEdit(note)} style={styles.iconBtn}>
                              <Edit2 size={16} color={theme.textMuted} />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => deleteNote(note.id)} style={styles.iconBtn}>
                              <Trash2 size={16} color={theme.danger} />
                            </TouchableOpacity>
                          </>
                        )}
                      </View>
                    </View>

                    {/* Note Content */}
                    {isEditing ? (
                      <TextInput
                        style={[styles.input, styles.textarea, styles.editInput]}
                        value={editContent}
                        onChangeText={setEditContent}
                        multiline
                        numberOfLines={3}
                        textAlignVertical="top"
                      />
                    ) : (
                      <Text style={styles.noteContent} numberOfLines={4}>
                        {note.content || "No content"}
                      </Text>
                    )}
                    <Text style={styles.noteDate}>
                      {note.createdAt.toLocaleDateString()}
                    </Text>
                    </View>
                  );
                })}
              </View>
            )}
          </ScrollView>
        </KeyboardAvoidingView>
      </AppBackground>
    </SafeAreaView>
  );
}

// Provide a default export so Expo Router can render this screen.
export default Notes;

const createStyles = (theme: UtilityPalette) =>
  StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "transparent" },
  container: { padding: 18, paddingBottom: 36 },
  header: {
    marginBottom: 22,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1,
    borderColor: theme.border,
    backgroundColor: theme.surface,
    position: "relative",
    overflow: "hidden",
  },
  backdropOrbA: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    right: -70,
    top: -70,
    backgroundColor: theme.orbA,
  },
  backdropOrbB: {
    position: "absolute",
    width: 110,
    height: 110,
    borderRadius: 55,
    left: -30,
    bottom: -45,
    backgroundColor: theme.orbB,
  },
  title: { fontSize: 24, fontWeight: "700", color: theme.text },
  subtitle: { fontSize: 13, color: theme.textSubtle, marginTop: 4 },
  card: {
    backgroundColor: theme.surface,
    borderRadius: 18,
    padding: 16,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: theme.border,
  },
  cardHeader: { flexDirection: "row", alignItems: "center", gap: 10, marginBottom: 14 },
  cardIcon: {
    width: 36, height: 36, borderRadius: 8,
    backgroundColor: theme.accentSoft,
    alignItems: "center", justifyContent: "center",
  },
  cardTitle: { fontSize: 16, fontWeight: "700", color: theme.text },
  input: {
    backgroundColor: theme.surfaceAlt,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: theme.border,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: theme.text,
    fontSize: 14,
    marginBottom: 10,
  },
  textarea: { height: 90, textAlignVertical: "top" },
  editInput: { backgroundColor: theme.surfaceAlt },
  addButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: theme.accent,
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    alignSelf: "flex-start",
    marginTop: 4,
  },
  addButtonText: { color: "#fff", fontWeight: "700", fontSize: 14 },
  notesGrid: { gap: 12 },
  noteCard: {
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
  },
  noteHeader: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", marginBottom: 8 },
  noteTitleRow: { flexDirection: "row", alignItems: "center", gap: 6, flex: 1 },
  noteTitle: { fontSize: 15, fontWeight: "700", color: theme.text, flex: 1 },
  noteActions: { flexDirection: "row", gap: 4 },
  iconBtn: { padding: 6 },
  noteContent: { fontSize: 13, color: theme.textSubtle, lineHeight: 18 },
  noteDate: { fontSize: 11, color: theme.textMuted, marginTop: 8 },
  emptyState: { alignItems: "center", paddingVertical: 60, gap: 8 },
  emptyTitle: { fontSize: 18, fontWeight: "600", color: theme.textMuted },
  emptySubtitle: { fontSize: 13, color: theme.textSubtle },
});
