import { makeAutoObservable, runInAction } from "mobx";
import AsyncStorage from "@react-native-async-storage/async-storage";

let auth = null;
let db = null;

// Lazily load Firebase (prevents duplicate initialization)
async function loadFirebase() {
  if (!auth || !db) {
    const firebase = await import("../firebase/config"); 
    auth = firebase.auth;
    db = firebase.db;
  }
}

class MainStore {
  user = null;
  favourites = [];
  isLoading = false;
  isLoadingAuth = true;
  error = null;

  unsubscribeFavs = null;

  constructor() {
    makeAutoObservable(this);
    this.init();
  }

  async init() {
    try {
      await loadFirebase();
      this.setupAuthListener();
    } catch (error) {
      console.error("[MainStore] Error initializing:", error);
      runInAction(() => {
        this.isLoadingAuth = false;
        this.error = error.message || 'Initialization error';
      });
    }
  }

  // Setup Firebase auth listener safely
  setupAuthListener() {
    console.log("[MainStore] Auth listener attaching...");

    import("firebase/auth").then(({ onAuthStateChanged }) => {
      // onAuthStateChanged fires immediately with current auth state
      // This will check if user is authenticated on app start
      onAuthStateChanged(auth, async (firebaseUser) => {
        console.log("[MainStore] Auth state changed", {
          hasUser: !!firebaseUser,
          uid: firebaseUser?.uid,
        });

        if (firebaseUser) {
          // User is authenticated - set user data and subscribe to favourites
          const userData = {
            uid: firebaseUser.uid,
            email: firebaseUser.email,
          };

          runInAction(() => {
            this.user = userData;
            this.isLoadingAuth = false;
            // Don't clear error here - preserve it if it was set during signup/login attempt
            // Only clear error on successful authentication from signup/login, not from auth state listener
          });

          await AsyncStorage.setItem("user", JSON.stringify(userData));
          console.log("[MainStore] User authenticated, subscribing to favourites");

          this.subscribeToFavourites(firebaseUser.uid);
        } else {
          // User is not authenticated - clear user data
          runInAction(() => {
            this.user = null;
            this.favourites = [];
            this.isLoadingAuth = false;
          });

          await AsyncStorage.removeItem("user");
          console.log("[MainStore] User not authenticated, cleared user data");

          if (this.unsubscribeFavs) {
            this.unsubscribeFavs();
            this.unsubscribeFavs = null;
          }
        }
      });
    }).catch((error) => {
      console.error("[MainStore] Error setting up auth listener:", error);
      // If auth listener fails, mark auth as loaded (no user)
      runInAction(() => {
        this.isLoadingAuth = false;
        this.user = null;
      });
    });
  }

  setLoading(isLoading) {
    runInAction(() => {
      this.isLoading = isLoading;
    });
  }

  // Signup
  async signup(email, password) {
    this.setLoading(true);
    await loadFirebase();

    runInAction(() => {
      this.isLoading = true;
      this.error = null; // Clear previous errors
    });

    try {
      const { createUserWithEmailAndPassword } = await import("firebase/auth");

      if (!auth) {
        throw new Error("Firebase auth not initialized");
      }

      const userCredential = await createUserWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Success - clear any previous errors
      runInAction(() => {
        this.error = null;
      });

      return !!userCredential.user;
    } catch (err) {
      console.error("[MainStore] Signup error:", err);
      console.error("[MainStore] Signup error code:", err.code);
      console.error("[MainStore] Signup error message:", err.message);
      this.setLoading(false);

      // Extract user-friendly error message
      let errorMessage = 'An error occurred during signup';
      if (err.code) {
        // Firebase error codes
        switch (err.code) {
          case 'auth/network-request-failed':
            errorMessage = 'Network error. Please check your internet connection and try again.';
            break;
          case 'auth/email-already-in-use':
            errorMessage = 'This email is already registered. Please use a different email or try logging in.';
            break;
          case 'auth/invalid-email':
            errorMessage = 'Invalid email address. Please enter a valid email.';
            break;
          case 'auth/weak-password':
            errorMessage = 'Password is too weak. Please use a stronger password.';
            break;
          case 'auth/operation-not-allowed':
            errorMessage = 'Email/password accounts are not enabled. Please contact support.';
            break;
          default:
            errorMessage = err.message || err.code || 'An error occurred during signup';
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      runInAction(() => {
        this.error = errorMessage;
      });
      console.log("[MainStore] Error set in store:", this.error);
      return false;
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  // Login
  async login(email, password) {
    this.setLoading(true);

    await loadFirebase();

    runInAction(() => {
      this.isLoading = true;
      this.error = null; // Clear previous errors
    });

    try {
      const { signInWithEmailAndPassword } = await import("firebase/auth");

      if (!auth) {
        throw new Error("Firebase auth not initialized");
      }

      const userCredential = await signInWithEmailAndPassword(
        auth,
        email,
        password
      );

      // Success - clear any previous errors
      runInAction(() => {
        this.error = null;
      });

      return !!userCredential.user;
    } catch (err) {
      console.error("[MainStore] Login error:", err);
      console.error("[MainStore] Login error code:", err.code);
      console.error("[MainStore] Login error message:", err.message);
      this.setLoading(false);

      // Extract user-friendly error message
      let errorMessage = 'An error occurred during login';
      if (err.code) {
        // Firebase error codes
        switch (err.code) {
          case 'auth/network-request-failed':
            errorMessage = 'Network error. Please check your internet connection and try again.';
            break;
          case 'auth/user-not-found':
            errorMessage = 'No account found with this email. Please sign up first.';
            break;
          case 'auth/wrong-password':
            errorMessage = 'Incorrect password. Please try again.';
            break;
          case 'auth/invalid-email':
            errorMessage = 'Invalid email address. Please enter a valid email.';
            break;
          case 'auth/user-disabled':
            errorMessage = 'This account has been disabled. Please contact support.';
            break;
          case 'auth/too-many-requests':
            errorMessage = 'Too many failed attempts. Please try again later.';
            break;
          default:
            errorMessage = err.message || err.code || 'An error occurred during login';
        }
      } else if (err.message) {
        errorMessage = err.message;
      }
      
      runInAction(() => {
        this.error = errorMessage;
      });
      console.log("[MainStore] Error set in store:", this.error);
      return false;
    } finally {
      runInAction(() => {
        this.isLoading = false;
      });
    }
  }

  // Logout
  async logout() {
    await loadFirebase();

    runInAction(() => {
      this.isLoading = true;
    });

    const { signOut } = await import("firebase/auth");

    try {
      // Sign out from Firebase
      await signOut(auth);
      
      // Clear all AsyncStorage data on logout
      try {
        await AsyncStorage.clear();
        console.log("[MainStore] All AsyncStorage data cleared on logout");
      } catch (storageError) {
        console.error("[MainStore] Error clearing AsyncStorage:", storageError);
        // Continue with logout even if storage clear fails
      }
    } catch (err) {
      console.error("[MainStore] Logout error:", err);
      // Even if signOut fails, clear local data
      try {
        await AsyncStorage.clear();
        console.log("[MainStore] AsyncStorage cleared despite signOut error");
      } catch (storageError) {
        console.error("[MainStore] Error clearing AsyncStorage:", storageError);
      }
    } finally {
      runInAction(() => {
        this.user = null;
        this.favourites = [];
        this.isLoading = false;
        this.error = null; // Clear any errors on logout
      });
    }
  }

  // Subscribe to favourites - stores only event IDs
  // This is user-specific: only fetches favourites for the given user UID
  async subscribeToFavourites(uid) {
    await loadFirebase();

    // Unsubscribe from previous subscription if exists (e.g., user switching)
    if (this.unsubscribeFavs) {
      console.log('[MainStore] Unsubscribing from previous favourites');
      this.unsubscribeFavs();
      this.unsubscribeFavs = null;
    }

    const { collection, onSnapshot } = await import("firebase/firestore");

    // Firestore path: users/{uid}/favourites - this ensures user-specific data
    const favRef = collection(db, "users", uid, "favourites");
    console.log('[MainStore] Subscribing to favourites for user:', uid);
    console.log('[MainStore] Firestore path: users/', uid, '/favourites');

    // Ensure favourites is initialized as an array
    if (!Array.isArray(this.favourites)) {
      runInAction(() => {
        this.favourites = [];
      });
    }

    this.unsubscribeFavs = onSnapshot(favRef, (snapshot) => {
      // Store only event IDs from Firestore document IDs
      const eventIds = snapshot.docs.map((doc) => doc.id);
      runInAction(() => {
        this.favourites = eventIds;
      });
      console.log('[MainStore] Favourites updated for user:', uid);
      console.log('[MainStore] Number of favourites:', eventIds.length);
      console.log('[MainStore] Favourite event IDs:', eventIds);
    }, (error) => {
      console.error('[MainStore] Error subscribing to favourites for user:', uid, error);
      // Ensure favourites remains an array even on error
      runInAction(() => {
        if (!Array.isArray(this.favourites)) {
          this.favourites = [];
        }
      });
    });
  }

  // Toggle favourite - stores only event ID
  async toggleFavourite(event) {
    await loadFirebase();

    // Get current user from Firebase auth directly (more reliable than MobX state)
    // This prevents race conditions where toggleFavourite is called before MobX state is updated
    const firebaseUser = auth?.currentUser;

    // Fallback to MobX state if Firebase auth doesn't have user yet
    const userId = firebaseUser?.uid || this.user?.uid;

    if (!userId) {
      console.log('[MainStore] toggleFavourite - No user logged in', {
        hasFirebaseUser: !!firebaseUser,
        hasMobXUser: !!this.user,
        authObject: !!auth,
      });
      return false;
    }

    if (!event || !event.id) {
      console.error('[MainStore] toggleFavourite - Invalid event:', event);
      return false;
    }

    const { doc, getDoc, setDoc, deleteDoc } = await import(
      "firebase/firestore"
    );

    // Use event ID as document ID - store only the ID
    const ref = doc(db, "users", userId, "favourites", event.id);

    try {
      const existing = await getDoc(ref);

      if (existing.exists()) {
        // Remove from favourites
        console.log('[MainStore] toggleFavourite - Removing favourite:', event.id);
        await deleteDoc(ref);
        return false;
      } else {
        // Add to favourites - store only event ID and timestamp
        console.log('[MainStore] toggleFavourite - Adding favourite:', event.id);
        await setDoc(ref, {
          eventId: event.id,
          addedAt: new Date().toISOString(),
        });
        return true;
      }
    } catch (error) {
      console.error('[MainStore] toggleFavourite - Error:', error);
      this.error = error.message;
      return false;
    }
  }

  isFavourited(eventId) {
    if (!this.favourites || !Array.isArray(this.favourites)) {
      console.log('[MainStore] isFavourited - favourites is not an array:', this.favourites);
      return false;
    }
    // Check if eventId exists in favourites array (which now contains only IDs)
    const isFav = this.favourites.includes(eventId);
    console.log('[MainStore] isFavourited - Event ID:', eventId, 'In favourites:', isFav, 'Favourites array:', this.favourites);
    return isFav;
  }
}

export default MainStore;