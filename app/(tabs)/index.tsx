import { Ionicons } from '@expo/vector-icons';
import React, { useEffect, useState } from 'react';
import {
  Alert,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
//import { storage } from './utils/storage';
import { storage } from '../../utils/storage';

// Category options
const CATEGORIES = [
  'Food & Dining',
  'Transportation',
  'Shopping',
  'Entertainment',
  'Bills & Utilities',
  'Healthcare',
  'Education',
  'Other',
] as const;

// Category colors
const CATEGORY_COLORS: Record<typeof CATEGORIES[number], string> = {
  'Food & Dining': '#ef4444',
  'Transportation': '#f59e0b',
  'Shopping': '#8b5cf6',
  'Entertainment': '#ec4899',
  'Bills & Utilities': '#3b82f6',
  'Healthcare': '#10b981',
  'Education': '#06b6d4',
  'Other': '#6b7280',
};

// Types
interface User {
  name: string;
  email: string;
  password: string;
}

interface Expense {
  id: string;
  description: string;
  amount: number;
  category: typeof CATEGORIES[number];
  date: string;
  timestamp: string;
}

interface AuthForm {
  email: string;
  password: string;
  name: string;
}

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [authForm, setAuthForm] = useState<AuthForm>({ email: '', password: '', name: '' });

  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [showAddForm, setShowAddForm] = useState<boolean>(false);
  const [newExpense, setNewExpense] = useState<Omit<Expense, 'id' | 'timestamp'>>({
    description: '',
    amount: 0,
    category: CATEGORIES[0],
    date: new Date().toISOString().split('T')[0],
  });

  // Load data when user changes
  useEffect(() => {
    if (currentUser) loadData();
  }, [currentUser]);

  const loadData = async () => {
    try {
      const stored = await storage.get('expenses-data');
      if (stored) {
        const data: Record<string, Expense[]> = JSON.parse(stored.value);
        if (currentUser && data[currentUser.email]) {
          setExpenses(data[currentUser.email]);
        }
      }
    } catch (error) {
      console.log('No stored data found');
    }
  };

  const saveData = async (updatedExpenses: Expense[]) => {
    try {
      const stored = await storage.get('expenses-data');
      const allData: Record<string, Expense[]> = stored ? JSON.parse(stored.value) : {};

      if (currentUser) {
        allData[currentUser.email] = updatedExpenses;
        await storage.set('expenses-data', JSON.stringify(allData));
      }
    } catch (error) {
      console.error('Error saving data:', error);
    }
  };

  // Authentication
  const handleAuth = async () => {
    if (!authForm.email || !authForm.password) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    if (authMode === 'signup' && !authForm.name) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    try {
      const stored = await storage.get('users');
      const users: Record<string, User> = stored ? JSON.parse(stored.value) : {};

      if (authMode === 'signup') {
        if (users[authForm.email]) {
          Alert.alert('Error', 'User already exists!');
          return;
        }

        users[authForm.email] = {
          name: authForm.name,
          password: authForm.password,
          email: authForm.email,
        };

        await storage.set('users', JSON.stringify(users));
        Alert.alert('Success', 'Account created! Please login.');
        setAuthMode('login');
        setAuthForm({ email: '', password: '', name: '' });
      } else {
        const user = users[authForm.email];

        if (!user || user.password !== authForm.password) {
          Alert.alert('Error', 'Invalid email or password!');
          return;
        }

        setCurrentUser(user);
        setIsAuthenticated(true);
        setAuthForm({ email: '', password: '', name: '' });
      }
    } catch (error) {
      console.error('Auth error:', error);
      Alert.alert('Error', 'Authentication failed');
    }
  };

  const handleLogout = () => {
    Alert.alert('Logout', 'Are you sure you want to logout?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Logout',
        style: 'destructive',
        onPress: () => {
          setIsAuthenticated(false);
          setCurrentUser(null);
          setExpenses([]);
        },
      },
    ]);
  };

  const addExpense = async () => {
    if (!newExpense.description || !newExpense.amount) {
      Alert.alert('Error', 'Please fill all fields');
      return;
    }

    const expense: Expense = {
      ...newExpense,
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
    };

    const updatedExpenses = [...expenses, expense];
    setExpenses(updatedExpenses);
    await saveData(updatedExpenses);

    setNewExpense({
      description: '',
      amount: 0,
      category: CATEGORIES[0],
      date: new Date().toISOString().split('T')[0],
    });
    setShowAddForm(false);
    Alert.alert('Success', 'Expense added successfully!');
  };

  const deleteExpense = async (id: string) => {
    Alert.alert('Delete Expense', 'Are you sure you want to delete this expense?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          const updatedExpenses = expenses.filter((exp) => exp.id !== id);
          setExpenses(updatedExpenses);
          await saveData(updatedExpenses);
        },
      },
    ]);
  };

  // Calculate statistics
  const totalSpending = expenses.reduce((sum, exp) => sum + exp.amount, 0);

  const categorySpending: Record<typeof CATEGORIES[number], number> = {} as any;
  expenses.forEach((exp) => {
    categorySpending[exp.category] = (categorySpending[exp.category] || 0) + exp.amount;
  });

  const sortedCategories = Object.entries(categorySpending).sort(([, a], [, b]) => b - a);

  // AUTH SCREEN
  if (!isAuthenticated) {
    return (
      <SafeAreaProvider>
        <SafeAreaView style={styles.container}>
          <StatusBar barStyle="dark-content" />
          <ScrollView contentContainerStyle={styles.authContainer}>
            <View style={styles.authHeader}>
              <View style={styles.iconCircle}>
                <Ionicons name="wallet" size={40} color="#fff" />
              </View>
              <Text style={styles.authTitle}>Expense Tracker</Text>
              <Text style={styles.authSubtitle}>Manage your finances effortlessly</Text>
            </View>

            <View style={styles.authModeButtons}>
              <TouchableOpacity
                style={[styles.modeButton, authMode === 'login' && styles.modeButtonActive]}
                onPress={() => setAuthMode('login')}
              >
                <Text
                  style={[styles.modeButtonText, authMode === 'login' && styles.modeButtonTextActive]}
                >
                  Login
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modeButton, authMode === 'signup' && styles.modeButtonActive]}
                onPress={() => setAuthMode('signup')}
              >
                <Text
                  style={[
                    styles.modeButtonText,
                    authMode === 'signup' && styles.modeButtonTextActive,
                  ]}
                >
                  Sign Up
                </Text>
              </TouchableOpacity>
            </View>

            {authMode === 'signup' && (
              <TextInput
                style={styles.input}
                placeholder="Full Name"
                value={authForm.name}
                onChangeText={(text) => setAuthForm({ ...authForm, name: text })}
              />
            )}

            <TextInput
              style={styles.input}
              placeholder="Email"
              value={authForm.email}
              onChangeText={(text) => setAuthForm({ ...authForm, email: text })}
              keyboardType="email-address"
              autoCapitalize="none"
            />

            <TextInput
              style={styles.input}
              placeholder="Password"
              value={authForm.password}
              onChangeText={(text) => setAuthForm({ ...authForm, password: text })}
              secureTextEntry
            />

            <TouchableOpacity style={styles.authButton} onPress={handleAuth}>
              <Text style={styles.authButtonText}>
                {authMode === 'login' ? 'Login' : 'Create Account'}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </SafeAreaView>
      </SafeAreaProvider>
    );
  }

  // MAIN APP SCREEN
  return (
    <SafeAreaProvider>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" />

        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <View style={styles.headerIcon}>
              <Ionicons name="wallet" size={24} color="#fff" />
            </View>
            <View>
              <Text style={styles.headerTitle}>Expense Tracker</Text>
              <Text style={styles.headerSubtitle}>Welcome, {currentUser?.name}</Text>
            </View>
          </View>
          <TouchableOpacity onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={24} color="#374151" />
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          {/* Stats Cards */}
          <View style={styles.statsContainer}>
            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <Text style={styles.statLabel}>Total Spending</Text>
                <Ionicons name="trending-up" size={20} color="#ef4444" />
              </View>
              <Text style={styles.statValue}>${totalSpending.toFixed(2)}</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <Text style={styles.statLabel}>Total Expenses</Text>
                <Ionicons name="pie-chart" size={20} color="#6366f1" />
              </View>
              <Text style={styles.statValue}>{expenses.length}</Text>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statHeader}>
                <Text style={styles.statLabel}>Categories</Text>
                <Ionicons name="list" size={20} color="#10b981" />
              </View>
              <Text style={styles.statValue}>{Object.keys(categorySpending).length}</Text>
            </View>
          </View>

          {/* Category Breakdown */}
          {sortedCategories.length > 0 && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Category Breakdown</Text>
              {sortedCategories.map(([category, amount]) => {
                const percentage = (amount / totalSpending) * 100;
                return (
                  <View key={category} style={styles.categoryItem}>
                    <View style={styles.categoryHeader}>
                      <Text style={styles.categoryName}>{category}</Text>
                      <Text style={styles.categoryAmount}>
                        ${amount.toFixed(2)} ({percentage.toFixed(1)}%)
                      </Text>
                    </View>
                    <View style={styles.progressBar}>
                      <View
                        style={[
                          styles.progressFill,
                          { width: `${percentage}%`, backgroundColor: CATEGORY_COLORS[category as typeof CATEGORIES[number]] },
                        ]}
                      />
                    </View>
                  </View>
                );
              })}
            </View>
          )}

          {/* Add Expense Button */}
          <TouchableOpacity
            style={styles.addButton}
            onPress={() => setShowAddForm(!showAddForm)}
          >
            <Ionicons name="add-circle" size={24} color="#fff" />
            <Text style={styles.addButtonText}>Add New Expense</Text>
          </TouchableOpacity>

          {/* Add Expense Form */}
          {showAddForm && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>New Expense</Text>

              <TextInput
                style={styles.input}
                placeholder="Description"
                value={newExpense.description}
                onChangeText={(text) => setNewExpense({ ...newExpense, description: text })}
              />

              <TextInput
                style={styles.input}
                placeholder="Amount"
                value={newExpense.amount ? newExpense.amount.toString() : ''}
                onChangeText={(text) =>
                  setNewExpense({ ...newExpense, amount: parseFloat(text) || 0 })
                }
                keyboardType="decimal-pad"
              />

              <View style={styles.formButtons}>
                <TouchableOpacity
                  style={[styles.formButton, styles.formButtonPrimary]}
                  onPress={addExpense}
                >
                  <Text style={styles.formButtonTextPrimary}>Add Expense</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.formButton, styles.formButtonSecondary]}
                  onPress={() => setShowAddForm(false)}
                >
                  <Text style={styles.formButtonTextSecondary}>Cancel</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          {/* Expenses List */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>All Expenses</Text>

            {expenses.length === 0 ? (
              <Text style={styles.emptyText}>No expenses yet. Add your first expense!</Text>
            ) : (
              expenses
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .map((expense) => (
                  <View key={expense.id} style={styles.expenseItem}>
                    <View style={styles.expenseLeft}>
                      <View
                        style={[
                          styles.categoryDot,
                          { backgroundColor: CATEGORY_COLORS[expense.category] },
                        ]}
                      />
                      <View style={styles.expenseInfo}>
                        <Text style={styles.expenseDescription}>{expense.description}</Text>
                        <Text style={styles.expenseDetails}>
                          {expense.category} • {new Date(expense.date).toLocaleDateString()}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.expenseRight}>
                      <Text style={styles.expenseAmount}>${expense.amount.toFixed(2)}</Text>
                      <TouchableOpacity onPress={() => deleteExpense(expense.id)}>
                        <Ionicons name="trash-outline" size={20} color="#ef4444" />
                      </TouchableOpacity>
                    </View>
                  </View>
                ))
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </SafeAreaProvider>
  );
}

// --- STYLES ---

const styles = StyleSheet.create({
  container:
    { flex: 1, backgroundColor: '#f3f4f6', },
  authContainer: { padding: 24, alignItems: 'center', },
  authHeader: { alignItems: 'center', marginBottom: 32, marginTop: 40, },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  authTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
  },
  authSubtitle: {
    fontSize: 16,
    color: '#6b7280',
  },
  authModeButtons: {
    flexDirection: 'row',
    gap: 8, marginBottom: 24,
    width: '100%',
  },
  modeButton: {
    flex: 1, paddingVertical: 12,
    borderRadius: 8,
    backgroundColor: '#e5e7eb',
    alignItems: 'center',
  },
  modeButtonActive: { backgroundColor: '#6366f1', },
  modeButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#6b7280',
  },
  modeButtonTextActive: { color: '#fff', },
  input: {
    width: '100%',
    backgroundColor: '#fff',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    marginBottom: 12,
    fontSize: 16,
  },
  authButton: {
    width: '100%',
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 8,
  },
  authButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  headerIcon: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#6366f1',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  headerSubtitle: {
    fontSize: 14,
    color: '#6b7280',
  },
  content: { flex: 1, padding: 16, },
  statsContainer: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 16,
  },
  statCard: {
    flex: 1,
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  statHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
  },
  section: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  categoryItem: { marginBottom: 16, },
  categoryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 14,
    fontWeight: '500',
    color: '#374151',
  },
  categoryAmount: { fontSize: 14, fontWeight: 'bold', color: '#1f2937', }, progressBar: { height: 8, backgroundColor: '#e5e7eb', borderRadius: 4, overflow: 'hidden', }, progressFill: { height: '100%', borderRadius: 4, }, addButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8, backgroundColor: '#6366f1', paddingVertical: 16, borderRadius: 12, marginBottom: 16, }, addButtonText: { color: '#fff', fontSize: 16, fontWeight: '600', }, formButtons: { flexDirection: 'row', gap: 12, }, formButton: { flex: 1, paddingVertical: 12, borderRadius: 8, alignItems: 'center', }, formButtonPrimary: { backgroundColor: '#6366f1', }, formButtonSecondary: { backgroundColor: '#e5e7eb', }, formButtonTextPrimary: { color: '#fff', fontSize: 16, fontWeight: '600', }, formButtonTextSecondary: { color: '#374151', fontSize: 16, fontWeight: '600', }, emptyText: { textAlign: 'center', color: '#6b7280', fontSize: 14, paddingVertical: 32, }, expenseItem: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: '#f3f4f6', }, expenseLeft: { flexDirection: 'row', alignItems: 'center', flex: 1, gap: 12, }, categoryDot: { width: 12, height: 12, borderRadius: 6, }, expenseInfo: { flex: 1, }, expenseDescription: { fontSize: 16, fontWeight: '600', color: '#1f2937', marginBottom: 4, }, expenseDetails: { fontSize: 12, color: '#6b7280', }, expenseRight: { flexDirection: 'row', alignItems: 'center', gap: 12, }, expenseAmount: { fontSize: 16, fontWeight: 'bold', color: '#1f2937', },
});