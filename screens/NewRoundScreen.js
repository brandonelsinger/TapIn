import { useEffect, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSQLiteContext } from 'expo-sqlite';
import { colors } from '../theme/colors';
import { selectFeedback } from '../utils/haptics';
import { i18n } from '../localization/i18n';

export default function NewRoundScreen({ navigation }) {
  const db = useSQLiteContext();
  const [course, setCourse] = useState('');
  const [courses, setCourses] = useState([]);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isAddingCourse, setIsAddingCourse] = useState(false);
  const [holes, setHoles] = useState(18);
  const [players, setPlayers] = useState([]);
  const [selectedIds, setSelectedIds] = useState([]);

  useEffect(() => {
    loadPlayers();
    loadCourses();
  }, []);

  async function loadPlayers() {
    const rows = await db.getAllAsync('SELECT * FROM players ORDER BY name');
    setPlayers(rows);
  }

  async function loadCourses() {
    const rows = await db.getAllAsync('SELECT DISTINCT course FROM rounds ORDER BY course');
    const courseNames = rows.map((row) => row.course);
    setCourses(courseNames);
    if (courseNames.length === 0) {
      setIsAddingCourse(true);
    }
  }

  function toggleDropdown() {
    selectFeedback();
    setIsDropdownOpen(!isDropdownOpen);
  }

  function chooseCourse(name) {
    selectFeedback();
    setCourse(name);
    setIsDropdownOpen(false);
  }

  function startAddCourse() {
    selectFeedback();
    setCourse('');
    setIsDropdownOpen(false);
    setIsAddingCourse(true);
  }

  function cancelAddCourse() {
    setCourse('');
    setIsAddingCourse(false);
  }

  function confirmNewCourse() {
    const typedCourse = course.trim();
    if (typedCourse === '') return;

    const existingCourse = courses.find(
      (savedCourse) => savedCourse.toLowerCase() === typedCourse.toLowerCase()
    );

    if (existingCourse) {
      setCourse(existingCourse);
    } else {
      setCourses([...courses, typedCourse].sort());
      setCourse(typedCourse);
    }

    selectFeedback();
    setIsAddingCourse(false);
  }

  function togglePlayer(id) {
    selectFeedback();
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter((selectedId) => selectedId !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  }

  function chooseHoles(number) {
    selectFeedback();
    setHoles(number);
  }

  const canStart = course.trim() !== '' && selectedIds.length > 0;

  function startRound() {
    const typedCourse = course.trim();
    const existingCourse = courses.find(
      (savedCourse) => savedCourse.toLowerCase() === typedCourse.toLowerCase()
    );
    const finalCourse = existingCourse ? existingCourse : typedCourse;

    const roundPlayers = players.filter((player) => selectedIds.includes(player.id));
    navigation.navigate('Score Entry', {
      course: finalCourse,
      holes: holes,
      players: roundPlayers,
    });
  }

  return (
    <View style={styles.container}>
      <Text style={styles.label}>{i18n.t('newRound.course')}</Text>

      {isAddingCourse ? (
        <View style={styles.addCourseRow}>
          <TextInput
            style={[styles.input, styles.addCourseInput]}
            placeholder={i18n.t('newRound.coursePlaceholder')}
            value={course}
            onChangeText={setCourse}
            autoFocus={courses.length > 0}
            accessibilityLabel={i18n.t('newRound.coursePlaceholder')}
            onSubmitEditing={confirmNewCourse}
            returnKeyType="done"
          />
          {courses.length > 0 && (
            <Pressable
              style={styles.cancelAddButton}
              onPress={cancelAddCourse}
              accessibilityRole="button"
              accessibilityLabel={i18n.t('common.cancel')}
              hitSlop={8}
            >
              <Ionicons name="close-circle" size={28} color={colors.inactive} />
            </Pressable>
          )}
        </View>
      ) : (
        <View>
          <Pressable
            style={styles.dropdownField}
            onPress={toggleDropdown}
            accessibilityRole="button"
            accessibilityLabel={course === '' ? i18n.t('newRound.chooseCourse') : course}
            accessibilityState={{ expanded: isDropdownOpen }}
          >
            <Text style={course === '' ? styles.dropdownPlaceholder : styles.dropdownText}>
              {course === '' ? i18n.t('newRound.chooseCourse') : course}
            </Text>
            <Ionicons
              name={isDropdownOpen ? 'chevron-up' : 'chevron-down'}
              size={22}
              color={colors.primary}
            />
          </Pressable>

          {isDropdownOpen && (
            <View style={styles.dropdownList}>
              <ScrollView style={styles.dropdownScroll}>
                {courses.map((savedCourse) => (
                  <Pressable
                    key={savedCourse}
                    style={styles.dropdownItem}
                    onPress={() => chooseCourse(savedCourse)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: savedCourse === course }}
                  >
                    <Text style={styles.dropdownItemText}>{savedCourse}</Text>
                    {savedCourse === course && (
                      <Ionicons name="checkmark" size={20} color={colors.primary} />
                    )}
                  </Pressable>
                ))}
              </ScrollView>

              <Pressable
                style={styles.addCourseItem}
                onPress={startAddCourse}
                accessibilityRole="button"
              >
                <Ionicons name="add-circle-outline" size={22} color={colors.primary} />
                <Text style={styles.addCourseText}>{i18n.t('newRound.addNewCourse')}</Text>
              </Pressable>
            </View>
          )}
        </View>
      )}

      <Text style={styles.label}>{i18n.t('newRound.holes')}</Text>
      <View style={styles.holesRow}>
        <Pressable
          style={[styles.holesButton, holes === 9 && styles.holesButtonSelected]}
          onPress={() => chooseHoles(9)}
          accessibilityRole="radio"
          accessibilityLabel={i18n.t('common.holesCount', { count: 9 })}
          accessibilityState={{ selected: holes === 9 }}
        >
          <Text style={[styles.holesText, holes === 9 && styles.holesTextSelected]}>9</Text>
        </Pressable>
        <Pressable
          style={[styles.holesButton, holes === 18 && styles.holesButtonSelected]}
          onPress={() => chooseHoles(18)}
          accessibilityRole="radio"
          accessibilityLabel={i18n.t('common.holesCount', { count: 18 })}
          accessibilityState={{ selected: holes === 18 }}
        >
          <Text style={[styles.holesText, holes === 18 && styles.holesTextSelected]}>18</Text>
        </Pressable>
      </View>

      <Text style={styles.label}>{i18n.t('newRound.players')}</Text>
      <FlatList
        style={styles.list}
        data={players}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <Pressable
              style={styles.playerRow}
              onPress={() => togglePlayer(item.id)}
              accessibilityRole="checkbox"
              accessibilityLabel={item.name}
              accessibilityState={{ checked: isSelected }}
            >
              <Ionicons
                name={isSelected ? 'checkmark-circle' : 'ellipse-outline'}
                size={26}
                color={isSelected ? colors.primary : colors.inactive}
              />
              <Text style={styles.playerName}>{item.name}</Text>
            </Pressable>
          );
        }}
        ListEmptyComponent={
          <Text style={styles.emptyText}>{i18n.t('newRound.empty')}</Text>
        }
      />

      <Pressable
        style={[styles.startButton, !canStart && styles.startButtonDisabled]}
        onPress={startRound}
        disabled={!canStart}
        accessibilityRole="button"
        accessibilityState={{ disabled: !canStart }}
        accessibilityHint={i18n.t('newRound.startHint')}
      >
        <Text style={styles.startButtonText}>{i18n.t('newRound.startRound')}</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    marginTop: 8,
  },
  input: {
    backgroundColor: colors.white,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 16,
  },
  addCourseRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  addCourseInput: {
    flex: 1,
  },
  cancelAddButton: {
    marginLeft: 8,
  },
  dropdownField: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  dropdownText: {
    fontSize: 16,
  },
  dropdownPlaceholder: {
    fontSize: 16,
    color: colors.inactive,
  },
  dropdownList: {
    backgroundColor: colors.white,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 8,
    marginTop: 4,
  },
  dropdownScroll: {
    maxHeight: 200,
  },
  dropdownItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderBottomWidth: 0.5,
    borderBottomColor: colors.inactive,
  },
  dropdownItemText: {
    fontSize: 16,
  },
  addCourseItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 14,
    backgroundColor: colors.stripe,
    borderBottomLeftRadius: 8,
    borderBottomRightRadius: 8,
  },
  addCourseText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: colors.primary,
    marginLeft: 8,
  },
  holesRow: {
    flexDirection: 'row',
  },
  holesButton: {
    flex: 1,
    borderColor: colors.primary,
    borderWidth: 1,
    borderRadius: 8,
    paddingVertical: 12,
    alignItems: 'center',
    marginRight: 8,
    backgroundColor: colors.white,
  },
  holesButtonSelected: {
    backgroundColor: colors.primary,
  },
  holesText: {
    fontSize: 18,
    color: colors.primary,
    fontWeight: 'bold',
  },
  holesTextSelected: {
    color: colors.white,
  },
  list: {
    flex: 1,
  },
  playerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 8,
    padding: 14,
    marginBottom: 8,
  },
  playerName: {
    fontSize: 18,
    marginLeft: 12,
  },
  emptyText: {
    textAlign: 'center',
    color: colors.inactive,
    marginTop: 24,
  },
  startButton: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 8,
  },
  startButtonDisabled: {
    backgroundColor: colors.inactive,
  },
  startButtonText: {
    color: colors.white,
    fontSize: 18,
    fontWeight: 'bold',
  },
});
