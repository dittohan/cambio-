import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, updateDoc, deleteDoc, doc, onSnapshot, query, orderBy, setDoc, getDocs } from 'firebase/firestore';

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyCylLz3ylprNC8NBy2OpWAu7luK3Z7nxnw",
  authDomain: "cambiooo.firebaseapp.com",
  projectId: "cambiooo",
  storageBucket: "cambiooo.firebasestorage.app",
  messagingSenderId: "1060852930651",
  appId: "1:1060852930651:web:f59ad464d18c86954e477e",
  measurementId: "G-EFHX24J00M"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

// Collection references
const gamesCollection = collection(db, 'games');
const playersCollection = collection(db, 'players');

// Default players (used for migration/fallback)
export const DEFAULT_PLAYERS = ['Gorub', 'Mini Moh', 'Momad', 'Balding Jamun', 'Sharjah Boy'];

// Legacy export for backwards compatibility (will be replaced by dynamic players)
export const PLAYERS = DEFAULT_PLAYERS;

// Add a new game
export const addGame = async (gameData) => {
  const docRef = await addDoc(gamesCollection, {
    ...gameData,
    createdAt: new Date().toISOString()
  });
  return docRef.id;
};

// Update a game
export const updateGame = async (gameId, gameData) => {
  const gameDoc = doc(db, 'games', gameId);
  await updateDoc(gameDoc, gameData);
};

// Delete a game
export const deleteGame = async (gameId) => {
  const gameDoc = doc(db, 'games', gameId);
  await deleteDoc(gameDoc);
};

// Subscribe to games (real-time updates)
export const subscribeToGames = (callback) => {
  const q = query(gamesCollection, orderBy('createdAt', 'desc'));
  return onSnapshot(q, (snapshot) => {
    const games = snapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
    callback(games);
  });
};

// Player Management
export const addPlayer = async (playerName) => {
  const trimmedName = playerName.trim();
  if (!trimmedName) throw new Error('Player name cannot be empty');

  const docRef = doc(db, 'players', trimmedName);
  await setDoc(docRef, {
    name: trimmedName,
    createdAt: new Date().toISOString()
  });
  return trimmedName;
};

export const removePlayer = async (playerName) => {
  const playerDoc = doc(db, 'players', playerName);
  await deleteDoc(playerDoc);
};

export const subscribeToPlayers = (callback) => {
  const q = query(playersCollection, orderBy('createdAt', 'asc'));
  return onSnapshot(q, (snapshot) => {
    const players = snapshot.docs.map(doc => doc.data().name);
    callback(players);
  });
};

// Initialize players collection if empty (migration)
export const initializePlayers = async () => {
  const snapshot = await getDocs(playersCollection);
  if (snapshot.empty) {
    // Migrate default players to Firestore
    for (const player of DEFAULT_PLAYERS) {
      await addPlayer(player);
    }
  }
};

export { db };
